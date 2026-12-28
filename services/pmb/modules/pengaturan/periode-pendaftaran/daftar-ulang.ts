import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { forgetByPattern } from "../../../helpers/redis/cache";
import { labelStatusDaftarUlang, POLA_CACHE_DAFTAR_ULANG, prosesLunasMassal, statusDaftarUlang, type StatusDaftarUlang } from "../../daftar-ulang/aturan";
import { batalkanDaftarUlangRepository, jawabanPendaftarRepository, terbitkanNimRepository } from "../../daftar-ulang/repository";
import { eksporDaftarUlang } from "../../kelulusan/excel";
import { getPenetapanRepository } from "../../kelulusan/repository";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;
type Params = { id_jenis_program_periode_pendaftaran: string };

const uuid = { type: "string", format: "uuid" } as const;
const paramsJenisProgram = { type: "object", required: ["id_jenis_program_periode_pendaftaran"], properties: { id_jenis_program_periode_pendaftaran: uuid } };
const paramsPendaftar = {
   type: "object",
   required: ["id_jenis_program_periode_pendaftaran", "id_pendaftar"],
   properties: { id_jenis_program_periode_pendaftaran: uuid, id_pendaftar: uuid },
};

/** Schema route daftar ulang per jenis program periode. */
export const schemaDaftarUlang = {
   jenisProgram: { params: paramsJenisProgram },
   pendaftar: { params: paramsPendaftar },
   lunas: {
      params: paramsJenisProgram,
      body: {
         type: "object",
         required: ["id_pendaftar", "catatan_pembayaran"],
         additionalProperties: false,
         properties: {
            id_pendaftar: { type: "array", minItems: 1, uniqueItems: true, items: uuid },
            catatan_pembayaran: { type: "string", minLength: 1, maxLength: 500 },
         },
      },
   },
};

const gagal = (reply: FastifyReply, status: number, message: string, extra: Record<string, unknown> = {}) =>
   reply.status(status).send({ success: false, message, ...extra });
const lupakanCache = async () => {
   await Promise.all(POLA_CACHE_DAFTAR_ULANG.map((pola) => forgetByPattern(pola)));
};

const muatJenisProgram = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_jenis_program_periode_pendaftaran: id } = request.params as Params;
   const jpp = await getPenetapanRepository(prisma, id);
   if (!jpp) return gagal(reply, 404, "Jenis program periode tidak ditemukan."), null;
   return jpp;
};

/** Pendaftar jenis program yang diterima (punya pilihan DITERIMA) beserta baris daftar ulangnya. */
const getPendaftarDiterimaRepository = async (prisma: PrismaClient, id_jpp: string) => {
   const rows = await prisma.pendaftar.findMany({
      where: { id_jenis_program_periode_pendaftaran: id_jpp, pilihan_prodi_pendaftar: { some: { status_lulus: "DITERIMA" } } },
      select: {
         id: true,
         kode_pendaftar: true,
         nama_mahasiswa: true,
         nik: true,
         aktif: true,
         pilihan_prodi_pendaftar: { where: { status_lulus: "DITERIMA" }, select: { program_studi: { select: { nama: true } } } },
         daftar_ulang_pendaftar: { select: { dikonfirmasi_pada: true, lunas_pada: true, nim: true } },
         pembatalan_nim_pendaftar: { select: { id: true } },
      },
   });
   return rows
      .map((p) => ({
         id_pendaftar: p.id,
         kode: p.kode_pendaftar ?? "",
         nama: p.nama_mahasiswa,
         nik: p.nik,
         prodi: p.pilihan_prodi_pendaftar[0]?.program_studi.nama ?? "",
         aktif: p.aktif === "IYA",
         status: statusDaftarUlang(p.daftar_ulang_pendaftar),
         dikonfirmasi_pada: p.daftar_ulang_pendaftar?.dikonfirmasi_pada ?? null,
         lunas_pada: p.daftar_ulang_pendaftar?.lunas_pada ?? null,
         nim: p.daftar_ulang_pendaftar?.nim ?? null,
         nim_dibatalkan: Boolean(p.pembatalan_nim_pendaftar),
      }))
      .sort((a, b) => a.prodi.localeCompare(b.prodi) || a.kode.localeCompare(b.kode));
};

const getTanggalDaftarUlang = async (prisma: PrismaClient, id_periode: string) => {
   const p = await prisma.periode_pendaftaran.findUnique({
      where: { id: id_periode },
      select: { tanggal_awal_daftar_ulang: true, tanggal_akhir_daftar_ulang: true },
   });
   return { tanggal_awal: DateHelper.toISODate(p?.tanggal_awal_daftar_ulang), tanggal_akhir: DateHelper.toISODate(p?.tanggal_akhir_daftar_ulang) };
};

/** Daftar pendaftar diterima dan status daftar ulangnya; kosong sebelum kelulusan diumumkan. */
export const getDaftarUlangService: Handler = async (prisma, request, reply) => {
   const jpp = await muatJenisProgram(prisma, request, reply);
   if (!jpp) return reply;

   const [tanggal, pendaftar] = await Promise.all([
      getTanggalDaftarUlang(prisma, jpp.id_periode_pendaftaran),
      jpp.diumumkan ? getPendaftarDiterimaRepository(prisma, jpp.id) : Promise.resolve([]),
   ]);
   const hitung = (s: StatusDaftarUlang) => pendaftar.filter((p) => p.status === s).length;

   return reply.send({
      success: true,
      data: {
         jenis_program: jpp.jenis_program.nama,
         ...tanggal,
         diumumkan: jpp.diumumkan,
         ringkasan: { diterima: pendaftar.length, belum: hitung("BELUM"), menunggu: hitung("MENUNGGU_PEMBAYARAN"), lunas: hitung("LUNAS") },
         pendaftar: pendaftar.map(({ nik: _nik, ...p }) => p),
      },
   });
};

/** Tandai lunas (massal) dan terbitkan NIM; urut waktu konfirmasi lalu kode. */
export const tandaiLunasService: Handler = async (prisma, request, reply) => {
   const jpp = await muatJenisProgram(prisma, request, reply);
   if (!jpp) return reply;
   const body = request.body as { id_pendaftar: string[]; catatan_pembayaran: string };
   const catatan = body.catatan_pembayaran.trim();
   if (!catatan) return gagal(reply, 400, "Validasi gagal", { errors: { catatan_pembayaran: "Catatan pembayaran wajib diisi." } });

   const rows = await prisma.pendaftar.findMany({
      where: { id: { in: body.id_pendaftar } },
      select: { id: true, kode_pendaftar: true, id_jenis_program_periode_pendaftaran: true, daftar_ulang_pendaftar: { select: { dikonfirmasi_pada: true } } },
   });
   const byId = new Map(rows.map((r) => [r.id, r]));
   const asing: { kode: string; pesan: string }[] = [];

   const waktu = (id: string) => {
      const d = byId.get(id)?.daftar_ulang_pendaftar?.dikonfirmasi_pada;
      return d ? new Date(d).getTime() : Infinity;
   };
   const urut = [...body.id_pendaftar].sort((a, b) => waktu(a) - waktu(b) || (byId.get(a)?.kode_pendaftar ?? a).localeCompare(byId.get(b)?.kode_pendaftar ?? b));

   const sah: { id: string; kode: string }[] = [];
   for (const id of urut) {
      const p = byId.get(id);
      const kode = p?.kode_pendaftar ?? id;
      if (!p || p.id_jenis_program_periode_pendaftaran !== jpp.id) asing.push({ kode, pesan: "Bukan pendaftar jenis program ini." });
      else sah.push({ id, kode });
   }
   const user = request.user?.preferred_username ?? null;
   const { lunas, sudah, gagal: gagalProses } = await prosesLunasMassal(sah, (id) => terbitkanNimRepository(prisma, { id_pendaftar: id, catatan, user }));
   const gagalList = [...asing, ...gagalProses];

   if (lunas.length > 0) await lupakanCache();
   return reply.send({
      success: true,
      message: `${lunas.length} ditandai lunas, ${sudah} sudah lunas sebelumnya.`,
      data: { lunas, gagal: gagalList },
   });
};

/** Batalkan konfirmasi yang belum lunas: hapus baris daftar ulang dan jawaban kuesionernya. */
export const batalkanDaftarUlangService: Handler = async (prisma, request, reply) => {
   const { id_jenis_program_periode_pendaftaran, id_pendaftar } = request.params as Params & { id_pendaftar: string };
   const hasil = await batalkanDaftarUlangRepository(prisma, { id_pendaftar, id_jenis_program_periode_pendaftaran });
   if (hasil === "TIDAK_ADA") return gagal(reply, 404, "Data daftar ulang tidak ditemukan.");
   if (hasil === "SUDAH_LUNAS") return gagal(reply, 409, "Daftar ulang yang sudah lunas tidak dapat dibatalkan.");
   await lupakanCache();
   return reply.send({ success: true, message: "Konfirmasi daftar ulang dibatalkan." });
};

/** Jawaban kuesioner seorang pendaftar beserta pertanyaan periodenya. */
export const getJawabanDaftarUlangService: Handler = async (prisma, request, reply) => {
   const { id_jenis_program_periode_pendaftaran: idJpp, id_pendaftar } = request.params as Params & { id_pendaftar: string };
   const hasil = await jawabanPendaftarRepository(prisma, id_pendaftar);
   if (!hasil || hasil.id_jenis_program_periode_pendaftaran !== idJpp) return gagal(reply, 404, "Data pendaftar tidak ditemukan.");
   return reply.send({ success: true, data: hasil.jawaban });
};

/** Ekspor xlsx data daftar ulang pendaftar diterima. */
export const eksporDaftarUlangService: Handler = async (prisma, request, reply) => {
   const jpp = await muatJenisProgram(prisma, request, reply);
   if (!jpp) return reply;
   if (!jpp.diumumkan) return gagal(reply, 409, "Kelulusan jenis program ini belum diumumkan.");

   const pendaftar = await getPendaftarDiterimaRepository(prisma, jpp.id);
   const buffer = await eksporDaftarUlang(
      `Daftar Ulang ${jpp.jenis_program.nama}`,
      pendaftar.map((p) => ({
         kode: p.kode,
         nama: p.nama,
         nik: p.nik ?? "",
         prodi: p.prodi,
         jenis_program: jpp.jenis_program.nama,
         status: labelStatusDaftarUlang(p.status, p.nim_dibatalkan),
         nim: p.nim ?? "",
         tanggal_lunas: DateHelper.toISODate(p.lunas_pada) ?? "",
      })),
   );
   return reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .header("Content-Disposition", 'attachment; filename="daftar-ulang.xlsx"')
      .header("Cache-Control", "private, no-store")
      .send(buffer);
};
