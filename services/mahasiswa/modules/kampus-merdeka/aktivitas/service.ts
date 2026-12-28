import { FastifyReply, FastifyRequest } from "fastify";
import { encode } from "html-entities";
import { PrismaClient } from "../../../../../generated/prisma/client";
import type { ProgramMbkm } from "../../../../types/program_mbkm";
import type { querystring } from "../../../common/schema";
import { DateHelper } from "../../../helpers/date";
import { bumpCacheVersion, forgetByPatternDebounced, getCacheVersion, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import {
   createRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   getReferensiPendaftaranRepository,
   getRiwayatPendidikanRepository,
} from "./repository";
import type { AktivitasData } from "./repository";

/** Status awal aktivitas MBKM saat mahasiswa mendaftar: uuid tetap "Diajukan" (prisma/sql/20261218_status_aktivitas_mbkm_id_uuid.sql). */
const ID_STATUS_PENDAFTARAN = "6c1a3602-3b2a-407a-9966-dbe730728400";

/** Cache daftar aktivitas MBKM di service mbkm (admin), agar pendaftaran baru langsung terlihat. */
const CACHE_PATTERN_ADMIN = "GET:/aktivitas-mbkm*";

type AktivitasParams = { id_aktivitas_mbkm: string };

type DaftarAktivitasBody = {
   id_periode: number;
   id_jenis_aktivitas_mahasiswa: number;
   judul: string;
   judul_en?: string | null;
   program_mbkm: ProgramMbkm;
   tanggal_mulai: string;
   tanggal_selesai: string;
   deskripsi?: string | null;
   capaian_dan_materi?: string | null;
   id_instansi: number;
   id_posisi_pekerjaan_mitra: string;
};

type ValidationErrors = Partial<Record<keyof DaftarAktivitasBody, string>>;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const sendError = (reply: FastifyReply, status: 401 | 404, message: string) =>
   reply.status(status).send({
      success: false,
      message,
   });

const sanitizeString = (value: string | null | undefined): string | null => {
   if (typeof value !== "string") return null;

   const cleaned = value.trim().replaceAll(/\s+/g, " ");

   return cleaned.length ? cleaned : null;
};

const encodeNullable = (value: string | null | undefined): string | null => {
   const cleaned = sanitizeString(value);

   return cleaned ? encode(cleaned) : null;
};

/** Cache aktivitas bersifat per mahasiswa; invalidasi cukup dengan menaikkan versi. */
const aktivitasCacheScope = (nim: string): string => `aktivitas-mbkm:${nim}`;

const buildCacheKeyMahasiswa = async (request: FastifyRequest, nim: string): Promise<string> =>
   `${buildCacheKey(request)}:${nim}:v${await getCacheVersion(aktivitasCacheScope(nim))}`;

/** Tanggal hari ini (WIB) sebagai kolom DATE. */
const getTanggalHariIni = (): Date => new Date(DateHelper.toISODate(DateHelper.now()) ?? Date.now());

const validateBody = async (prisma: PrismaClient, body: DaftarAktivitasBody): Promise<ValidationErrors> => {
   const errors: ValidationErrors = {};

   if (body.tanggal_selesai < body.tanggal_mulai) {
      errors.tanggal_selesai = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
   }

   const { periode, jenisAktivitas, posisi } = await getReferensiPendaftaranRepository(
      prisma,
      Number(body.id_periode),
      Number(body.id_jenis_aktivitas_mahasiswa),
      body.id_posisi_pekerjaan_mitra,
   );

   if (!periode) {
      errors.id_periode = "Periode tidak ditemukan.";
   } else if (periode.status !== "AKTIF") {
      errors.id_periode = "Pendaftaran hanya dapat dilakukan pada periode yang sedang aktif.";
   }

   if (!jenisAktivitas?.untuk_kampus_merdeka) {
      errors.id_jenis_aktivitas_mahasiswa = "Jenis aktivitas tidak tersedia untuk kampus merdeka.";
   }

   if (!posisi || posisi.aktif !== "IYA") {
      errors.id_posisi_pekerjaan_mitra = "Posisi pekerjaan mitra tidak ditemukan.";
   } else if (posisi.id_instansi !== Number(body.id_instansi)) {
      errors.id_posisi_pekerjaan_mitra = "Posisi pekerjaan tidak sesuai dengan instansi yang dipilih.";
   }

   return errors;
};

const buildData = (body: DaftarAktivitasBody, id_riwayat_pendidikan: string, nim: string): AktivitasData => ({
   id_periode: Number(body.id_periode),
   id_jenis_aktivitas_mahasiswa: Number(body.id_jenis_aktivitas_mahasiswa),
   id_status_aktivitas_mbkm: ID_STATUS_PENDAFTARAN,
   id_riwayat_pendidikan,
   judul: sanitizeString(body.judul) ?? "",
   judul_en: sanitizeString(body.judul_en),
   program_mbkm: body.program_mbkm,
   tanggal_mulai: new Date(body.tanggal_mulai),
   tanggal_selesai: new Date(body.tanggal_selesai),
   deskripsi: encodeNullable(body.deskripsi),
   // SK belum ada saat pendaftaran; nilai sementara ini diperbarui oleh admin MBKM.
   nomor_sk: "",
   tanggal_sk: getTanggalHariIni(),
   capaian_dan_materi: encodeNullable(body.capaian_dan_materi),
   id_instansi: Number(body.id_instansi),
   id_posisi_pekerjaan_mitra: body.id_posisi_pekerjaan_mitra,
   user_modified: nim,
});

// ---------------------------------------------------------------------------
// GET /kampus-merdeka/aktivitas
// ---------------------------------------------------------------------------

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const skip = take * (Number(query.page) || 0);

   const data = await remember({
      key: await buildCacheKeyMahasiswa(request, nim),
      callback: async () => {
         const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

         if (!riwayatPendidikan) return { data: [], total: 0 };

         return await getAllRepository(prisma, {
            ...query,
            take,
            skip,
            id_riwayat_pendidikan: riwayatPendidikan.id,
         });
      },
   });

   return reply.send({
      success: true,
      ...data,
   });
};

// ---------------------------------------------------------------------------
// GET /kampus-merdeka/aktivitas/form-options
// ---------------------------------------------------------------------------

/** Pilihan form sama untuk semua mahasiswa, jadi cache-nya dipakai bersama. */
export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFormOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

// ---------------------------------------------------------------------------
// GET /kampus-merdeka/aktivitas/:id_aktivitas_mbkm
// ---------------------------------------------------------------------------

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const params = request.params as AktivitasParams;

   const data = await remember({
      key: await buildCacheKeyMahasiswa(request, nim),
      callback: async () => {
         const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

         if (!riwayatPendidikan) return null;

         return await getDetailRepository(prisma, params.id_aktivitas_mbkm, riwayatPendidikan.id);
      },
   });

   if (!data) return sendError(reply, 404, "Data aktivitas MBKM tidak ditemukan.");

   return reply.send({
      success: true,
      data,
   });
};

// ---------------------------------------------------------------------------
// POST /kampus-merdeka/aktivitas
// ---------------------------------------------------------------------------

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const body = request.body as DaftarAktivitasBody;

   const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

   if (!riwayatPendidikan) return sendError(reply, 404, "Data riwayat pendidikan tidak ditemukan.");

   const errors = await validateBody(prisma, body);

   if (Object.keys(errors).length) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors,
      });
   }

   const created = await createRepository(prisma, buildData(body, riwayatPendidikan.id, nim));

   await bumpCacheVersion(aktivitasCacheScope(nim));
   forgetByPatternDebounced(CACHE_PATTERN_ADMIN);

   // `data.id` dipakai frontend bila perlu mengunggah file pendukung setelah data tersimpan.
   return reply.send({
      success: true,
      message: "Pendaftaran aktivitas MBKM berhasil.",
      data: created,
   });
};
