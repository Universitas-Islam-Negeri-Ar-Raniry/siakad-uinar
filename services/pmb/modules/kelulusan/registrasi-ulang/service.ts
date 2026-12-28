import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import type { querystring } from "../../../common/schema";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { POLA_CACHE_DAFTAR_ULANG, prosesLunasMassal } from "../../daftar-ulang/aturan";
import { batalkanDaftarUlangRepository, jawabanPendaftarRepository, terbitkanNimRepository } from "../../daftar-ulang/repository";
import { getBerkasRepository, getSyaratBerkasRepository, kirimBerkasDrive, KODE_SYARAT_DAFTAR_ULANG, type ParamsBerkas } from "../../pendaftar/berkas";
import { bacaIsiBerkas, hapusBerkasPendaftar, simpanBerkasPendaftar } from "../../pendaftar/simpan-berkas";
import { eksporDaftarUlang } from "../excel";
import { hariIniLokal } from "../repository";
import { filterDariQuery, kunciCacheHarian, pilahTargetLunas, TTL_DAFTAR, type QueryRegistrasi } from "./aturan";
import { getAllRepository, getBarisEksporRepository, getDetailRepository, getFormOptionsRepository, getRingkasanRepository, getTargetLunasRepository } from "./repository";

type BodyLunas = { id_pendaftar: string[]; catatan_pembayaran: string };
type ParamsPendaftar = { id_pendaftar: string };

const TTL_FORM_OPTIONS = 60;

const gagal = (reply: FastifyReply, status: number, message: string, extra: Record<string, unknown> = {}) =>
   reply.status(status).send({ success: false, message, ...extra });

const lupakanCache = async () => {
   await Promise.all(POLA_CACHE_DAFTAR_ULANG.map((pola) => forgetByPattern(pola)));
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & QueryRegistrasi;

   const take = Number(query.limit) || 25;
   const filter = { ...filterDariQuery(query), take, skip: take * (Number(query.page) || 0) };

   const data = await remember({
      key: kunciCacheHarian(buildCacheKey(request), hariIniLokal()),
      ttl: TTL_DAFTAR,
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({ success: true, ...data });
};

export const getRingkasanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const filter = filterDariQuery(request.query as QueryRegistrasi);

   const data = await remember({
      key: kunciCacheHarian(buildCacheKey(request), hariIniLokal()),
      ttl: TTL_DAFTAR,
      callback: async () => await getRingkasanRepository(prisma, filter),
   });

   return reply.send({ success: true, data });
};

export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_FORM_OPTIONS,
      callback: async () => await getFormOptionsRepository(prisma),
   });

   return reply.send({ success: true, data });
};

/** Tandai lunas (massal) dan terbitkan NIM lewat jalur yang sama dengan tab daftar ulang periode. */
export const tandaiLunasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as BodyLunas;
   const catatan = body.catatan_pembayaran.trim();
   if (!catatan) return gagal(reply, 400, "Validasi gagal", { errors: { catatan_pembayaran: "Catatan pembayaran wajib diisi." } });

   const target = pilahTargetLunas(body.id_pendaftar, await getTargetLunasRepository(prisma, body.id_pendaftar));
   const user = request.user?.preferred_username ?? null;
   const hasil = await prosesLunasMassal(target.proses, (id) => terbitkanNimRepository(prisma, { id_pendaftar: id, catatan, user }));

   const sudah = target.sudah + hasil.sudah;
   if (hasil.lunas.length > 0) await lupakanCache();

   return reply.send({
      success: true,
      message: `${hasil.lunas.length} ditandai lunas, ${sudah} sudah lunas sebelumnya.`,
      data: { lunas: hasil.lunas, gagal: [...target.gagal, ...hasil.gagal] },
   });
};

export const batalkanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as ParamsPendaftar;
   // Halaman ini hanya mengelola pendaftar diterima yang sudah diumumkan.
   const [target] = await getTargetLunasRepository(prisma, [id_pendaftar]);
   if (!target?.dalam_cakupan) return gagal(reply, 404, "Data daftar ulang tidak ditemukan.");
   const hasil = await batalkanDaftarUlangRepository(prisma, { id_pendaftar });
   if (hasil === "TIDAK_ADA") return gagal(reply, 404, "Data daftar ulang tidak ditemukan.");
   if (hasil === "SUDAH_LUNAS") return gagal(reply, 409, "Daftar ulang yang sudah lunas tidak dapat dibatalkan.");
   await lupakanCache();
   return reply.send({ success: true, message: "Konfirmasi daftar ulang dibatalkan." });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as ParamsPendaftar;
   const data = await remember({
      key: kunciCacheHarian(buildCacheKey(request), hariIniLokal()),
      ttl: TTL_DAFTAR,
      callback: async () => await getDetailRepository(prisma, id_pendaftar),
   });
   if (!data) return gagal(reply, 404, "Data daftar ulang tidak ditemukan.");
   return reply.send({ success: true, data });
};

/** Syarat berkas daftar ulang periode pendaftar beserta berkas yang sudah dikirim; hanya pendaftar dalam cakupan. */
export const getBerkasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as ParamsPendaftar;
   const [target] = await getTargetLunasRepository(prisma, [id_pendaftar]);
   if (!target?.dalam_cakupan) return gagal(reply, 404, "Data daftar ulang tidak ditemukan.");
   return reply.send({ success: true, data: { berkas: await getBerkasRepository(prisma, id_pendaftar, KODE_SYARAT_DAFTAR_ULANG) } });
};

/** Syarat berkas daftar ulang milik periode pendaftar; `null` bila pendaftar di luar cakupan atau syarat bukan miliknya. */
const syaratDaftarUlang = async (prisma: PrismaClient, params: ParamsBerkas) => {
   const [target] = await getTargetLunasRepository(prisma, [params.id_pendaftar]);
   if (!target?.dalam_cakupan) return null;
   return await getSyaratBerkasRepository(prisma, params, KODE_SYARAT_DAFTAR_ULANG);
};

/** Admin mengunggah/mengganti berkas daftar ulang; berkas langsung valid atas nama admin. */
export const simpanBerkasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsBerkas;
   const syarat = await syaratDaftarUlang(prisma, params);
   if (!syarat) return gagal(reply, 404, "Syarat berkas tidak ditemukan.");

   const tipe = syarat.syarat_seleksi.tipe_syarat;
   const isi = await bacaIsiBerkas(request, tipe);
   if ("errors" in isi) return gagal(reply, 400, "Validasi gagal", { errors: isi.errors });

   const oleh = request.user?.preferred_username ?? null;
   await simpanBerkasPendaftar(prisma, request, { id_pendaftar: params.id_pendaftar, id_syarat_pendaftaran: syarat.id, tipe }, isi.data, oleh);
   await lupakanCache();
   return reply.send({ success: true, message: "Berkas berhasil disimpan." });
};

export const hapusBerkasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const berkas = (await syaratDaftarUlang(prisma, request.params as ParamsBerkas))?.berkas_pendaftar[0];
   if (!berkas) return gagal(reply, 404, "Berkas tidak ditemukan.");
   await hapusBerkasPendaftar(prisma, request, berkas);
   await lupakanCache();
   return reply.send({ success: true, message: "Berkas berhasil dihapus." });
};

export const unduhBerkasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) =>
   await kirimBerkasDrive(reply, await syaratDaftarUlang(prisma, request.params as ParamsBerkas));

export const getJawabanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as ParamsPendaftar;
   const hasil = await jawabanPendaftarRepository(prisma, id_pendaftar);
   if (!hasil) return gagal(reply, 404, "Data pendaftar tidak ditemukan.");
   return reply.send({ success: true, data: hasil.jawaban });
};

export const eksporService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const baris = await getBarisEksporRepository(prisma, filterDariQuery(request.query as QueryRegistrasi));
   const buffer = await eksporDaftarUlang("Registrasi Ulang", baris);
   return reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .header("Content-Disposition", 'attachment; filename="registrasi-ulang.xlsx"')
      .header("Cache-Control", "private, no-store")
      .send(buffer);
};
