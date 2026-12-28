import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { getJenisProgramKlaimRepository } from "../../pengaturan/periode-pendaftaran/repository";
import { POLA_CACHE_KELULUSAN } from "../aturan";
import { getPenetapanRepository } from "../repository";
import { getFormOptionsRepository } from "../registrasi-ulang/repository";
import {
   alasanKunciRekomendasi,
   alasanTolakRekomendasi,
   rekomendasiPerProdi,
   ringkasRekomendasi,
   saringBaris,
   targetTerapkanSaran,
   TTL_REKOMENDASI,
   type StatusRekomendasi,
} from "./aturan";
import {
   getDataRekomendasiRepository,
   getDaftarJenisProgramRepository,
   getJenisProgramPeriodeRepository,
   getPendaftarRepository,
   getProdiDibukaRepository,
   isPesertaLayakRepository,
   kunciJenisProgramRepository,
   tulisRekomendasiRepository,
} from "./repository";

type QueryLingkup = { id_periode_pendaftaran: string; id_jenis_program: string };
type QueryDaftar = QueryLingkup & { limit?: number; page?: number; id_program_studi?: string; status?: StatusRekomendasi | ""; search?: string };
type BodySimpan = { id_program_studi: string | null };
type BodyTerapkan = QueryLingkup & { timpa: boolean };
type Hasil = { status: 200; message: string } | { status: 404 | 409 | 422; message: string; errors?: Record<string, string> };

const TTL_FORM_OPTIONS = 60;
/** Menunggu kunci baris jenis program bisa lama bila "Terapkan saran" atau "Tetapkan" sedang berjalan. */
const TX_KUNCI = { maxWait: 10_000, timeout: 60_000 };
const TIDAK_ADA_JPP = "Jenis program periode tidak ditemukan.";
const TANPA_TAHAPAN = "Tidak ada tahapan bernilai; tentukan rekomendasi manual.";

const gagal = (reply: FastifyReply, status: number, message: string, extra: Record<string, unknown> = {}) =>
   reply.status(status).send({ success: false, message, ...extra });

const lupakanCache = async () => {
   await Promise.all(POLA_CACHE_KELULUSAN.map((pola) => forgetByPattern(pola)));
};

type DataJenisProgram = NonNullable<Awaited<ReturnType<typeof getDataRekomendasiRepository>>>;

/**
 * Periode + jenis program dipilih: satu jenis program (`satu`), `null` bila pasangan itu tidak ada.
 * Selain itu semua jenis program yang cocok digabung; dimuat berurutan agar tidak menghabiskan pool koneksi.
 */
const muatLingkup = async (prisma: PrismaClient, q: Partial<QueryLingkup>): Promise<{ satu: DataJenisProgram | null; rows: DataJenisProgram["rows"] } | null> => {
   if (q.id_periode_pendaftaran && q.id_jenis_program) {
      const id = await getJenisProgramPeriodeRepository(prisma, q.id_periode_pendaftaran, q.id_jenis_program);
      const d = id ? await getDataRekomendasiRepository(prisma, id) : null;
      return d ? { satu: d, rows: d.rows } : null;
   }
   const rows: DataJenisProgram["rows"] = [];
   for (const id of await getDaftarJenisProgramRepository(prisma, q)) {
      const d = await getDataRekomendasiRepository(prisma, id);
      if (d) rows.push(...d.rows);
   }
   return { satu: null, rows };
};

export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({ key: buildCacheKey(request), ttl: TTL_FORM_OPTIONS, callback: async () => await getFormOptionsRepository(prisma) });
   return reply.send({ success: true, data });
};

export const getRingkasanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as QueryLingkup;
   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_REKOMENDASI,
      callback: async () => {
         const d = await muatLingkup(prisma, query);
         if (!d) return null;
         const j = d.satu;
         const perProdi = rekomendasiPerProdi(d.rows);
         return {
            ...ringkasRekomendasi(d.rows),
            // Rincian jenis program (kunci, kuota, prodi) hanya bila periode dan jenis program dipilih.
            lingkup: j
               ? {
                    id_jenis_program_periode_pendaftaran: j.jpp.id,
                    jenis_program: j.jpp.jenis_program.nama,
                    terkunci: j.jpp.terkunci,
                    // Alasan hanya-baca (diumumkan atau periode khusus klaim); `null` = boleh diubah.
                    alasan_kunci: j.alasan_kunci,
                    ditetapkan: j.jpp.kelulusan_ditetapkan_pada ? { pada: j.jpp.kelulusan_ditetapkan_pada, oleh: j.jpp.kelulusan_ditetapkan_oleh } : null,
                    kuota_kosong: j.kuota_kosong,
                    tanpa_tahapan: j.tanpa_tahapan,
                    prodi: j.prodi.map((p) => ({ ...p, direkomendasikan: perProdi.get(p.id_program_studi) ?? 0 })),
                 }
               : null,
         };
      },
   });
   if (!data) return gagal(reply, 404, TIDAK_ADA_JPP);
   return reply.send({ success: true, data });
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as QueryDaftar;
   const take = Number(query.limit) || 25;
   const skip = take * (Number(query.page) || 0);

   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_REKOMENDASI,
      callback: async () => {
         const d = await muatLingkup(prisma, query);
         if (!d) return null;
         const tersaring = saringBaris(d.rows, {
            id_program_studi: query.id_program_studi || undefined,
            status: query.status || undefined,
            search: query.search?.trim() || undefined,
         });
         return { data: tersaring.slice(skip, skip + take), total: tersaring.length };
      },
   });
   if (!data) return gagal(reply, 404, TIDAK_ADA_JPP);
   return reply.send({ success: true, ...data });
};

/** Tolak perubahan bila kelulusan sudah diumumkan atau periode khusus klaim (tanpa seleksi). */
const alasanKunci = async (tx: Parameters<typeof getPenetapanRepository>[0], id_jpp: string): Promise<Hasil | null> => {
   const jpp = await getPenetapanRepository(tx, id_jpp);
   if (!jpp) return { status: 404, message: TIDAK_ADA_JPP };
   const klaim = await getJenisProgramKlaimRepository(tx, id_jpp);
   const tolak = alasanKunciRekomendasi({ terkunci: jpp.terkunci, khusus_klaim: klaim?.periode_pendaftaran.khusus_klaim });
   return tolak ? { status: 409, message: tolak } : null;
};

const kirim = async (reply: FastifyReply, hasil: Hasil) => {
   if (hasil.status !== 200) return gagal(reply, hasil.status, hasil.message, "errors" in hasil && hasil.errors ? { errors: hasil.errors } : {});
   await lupakanCache();
   return reply.send({ success: true, message: hasil.message });
};

/** Simpan rekomendasi satu pendaftar (atau kosongkan dengan `null`). */
export const simpanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as { id_pendaftar: string };
   const id_program_studi = (request.body as BodySimpan).id_program_studi || null;
   const user = request.user?.preferred_username;

   const hasil = await prisma.$transaction(async (tx): Promise<Hasil> => {
      const pendaftar = await getPendaftarRepository(tx, id_pendaftar);
      if (!pendaftar?.id_jenis_program_periode_pendaftaran) return { status: 404, message: "Pendaftar tidak ditemukan." };
      const id_jpp = pendaftar.id_jenis_program_periode_pendaftaran;

      await kunciJenisProgramRepository(tx, id_jpp);
      const kunci = await alasanKunci(tx, id_jpp);
      if (kunci) return kunci;

      if (!(await isPesertaLayakRepository(tx, { id: id_jpp, id_periode_pendaftaran: pendaftar.id_periode_pendaftaran }, id_pendaftar))) {
         return { status: 422, message: "Validasi gagal", errors: { id_program_studi: "Bukan peserta yang memenuhi syarat." } };
      }
      const alasan = alasanTolakRekomendasi({
         pilihan: pendaftar.pilihan_prodi_pendaftar.map((p) => p.id_program_studi),
         dibuka: await getProdiDibukaRepository(tx, id_jpp),
         id_program_studi,
      });
      if (alasan) return { status: 422, message: "Validasi gagal", errors: { id_program_studi: alasan } };

      await tulisRekomendasiRepository(tx, [{ id_pendaftar, id_program_studi }], user);
      return { status: 200, message: "Rekomendasi disimpan." };
   }, TX_KUNCI);

   return kirim(reply, hasil);
};

/** Ganti rekomendasi dengan saran sistem untuk satu jenis program. */
export const terapkanSaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as BodyTerapkan;
   const user = request.user?.preferred_username;

   const hasil = await prisma.$transaction(
      async (tx): Promise<Hasil> => {
         const id_jpp = await getJenisProgramPeriodeRepository(tx, body.id_periode_pendaftaran, body.id_jenis_program);
         if (!id_jpp) return { status: 404, message: TIDAK_ADA_JPP };

         await kunciJenisProgramRepository(tx, id_jpp);
         const kunci = await alasanKunci(tx, id_jpp);
         if (kunci) return kunci;

         const d = await getDataRekomendasiRepository(tx, id_jpp);
         if (!d) return { status: 404, message: TIDAK_ADA_JPP };
         if (d.kuota_kosong.length > 0) return { status: 409, message: `Kuota belum diisi: ${d.kuota_kosong.join(", ")}.` };
         if (d.tanpa_tahapan) return { status: 409, message: TANPA_TAHAPAN };

         const target = targetTerapkanSaran(d.rows, body.timpa);
         await tulisRekomendasiRepository(tx, target, user);
         return { status: 200, message: `Saran diterapkan ke ${target.length} pendaftar.` };
      },
      TX_KUNCI,
   );

   return kirim(reply, hasil);
};
