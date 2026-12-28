import { FastifyReply, FastifyRequest } from "fastify";
import { Readable } from "node:stream";
import { PrismaClient } from "../../../../../generated/prisma/client";
import type { JenisKegiatanAktivitas } from "../../../../types/jenis_kegiatan_aktivitas";
import { status_valid_aktivitas } from "../../../../types/status_valid_aktivitas";
import type { querystring } from "../../../common/schema";
import { DateHelper } from "../../../helpers/date";
import { bumpCacheVersion, forgetByPatternDebounced, getCacheVersion, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { deleteGoogleDriveFile, getDrive, uploadFileToGoogleDrive } from "../../../lib/google-drive";
import { silahStorage } from "../../../lib/google-folder";
import { readAndValidateUpload, UploadValidationError } from "../../../lib/upload";
import type { ValidatedUpload } from "../../../lib/upload";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   getReferensiRepository,
   getRiwayatPendidikanRepository,
   getStatusRepository,
   updateRepository,
   uploadDokumenRepository,
} from "./repository";
import type { AktivitasPrestasiData } from "./repository";

/** Cache admin (service akademik) yang menampilkan aktivitas & prestasi mahasiswa. */
const CACHE_PATTERNS_ADMIN = ["GET:/kemahasiswaan/aktivitas/aktivitas-dan-prestasi*", "GET:/kemahasiswaan/aktivitas/validasi-aktivitas*"];

type AktivitasPrestasiParams = { id_aktivitas_prestasi: string };

type AktivitasPrestasiBody = {
   id_kelompok_aktivitas_mahasiswa: string;
   id_periode: number;
   nama_aktivitas: string;
   nama_aktivitas_en?: string | null;
   id_tingkat_prestasi: number;
   id_peringkat_aktivitas?: string | null;
   jenis_kegiatan: JenisKegiatanAktivitas;
   jabatan?: string | null;
   lokasi_aktivitas?: string | null;
   penyelenggara: string;
   tanggal_mulai: string;
   tanggal_selesai: string;
   id_jenis_dokumen_pendukung: string;
   nomor_sk?: string | null;
   tanggal_sk?: string | null;
};

type ValidationErrors = Partial<Record<keyof AktivitasPrestasiBody, string>>;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const sendError = (reply: FastifyReply, status: 400 | 401 | 404 | 409, message: string) =>
   reply.status(status).send({
      success: false,
      message,
   });

const sanitizeString = (value: string | null | undefined): string | null => {
   if (typeof value !== "string") return null;

   const cleaned = value.trim().replaceAll(/\s+/g, " ");

   return cleaned.length ? cleaned : null;
};

/** Cache aktivitas & prestasi bersifat per mahasiswa; invalidasi cukup dengan menaikkan versi. */
const aktivitasPrestasiCacheScope = (nim: string): string => `aktivitas-prestasi:${nim}`;

const buildCacheKeyMahasiswa = async (request: FastifyRequest, nim: string): Promise<string> =>
   `${buildCacheKey(request)}:${nim}:v${await getCacheVersion(aktivitasPrestasiCacheScope(nim))}`;

const invalidateCache = async (nim: string): Promise<void> => {
   await bumpCacheVersion(aktivitasPrestasiCacheScope(nim));
   CACHE_PATTERNS_ADMIN.forEach((pattern) => forgetByPatternDebounced(pattern));
};

/** Tanggal hari ini (WIB) sebagai kolom DATE. */
const getTanggalHariIni = (): Date => new Date(DateHelper.toISODate(DateHelper.now()) ?? Date.now());

const validateBody = async (prisma: PrismaClient, body: AktivitasPrestasiBody): Promise<ValidationErrors> => {
   const errors: ValidationErrors = {};

   if (body.tanggal_selesai < body.tanggal_mulai) {
      errors.tanggal_selesai = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
   }

   const { periode, kelompokAktivitas, tingkatPrestasi, peringkatAktivitas, jenisDokumen } = await getReferensiRepository(
      prisma,
      Number(body.id_periode),
      body.id_kelompok_aktivitas_mahasiswa,
      Number(body.id_tingkat_prestasi),
      body.id_peringkat_aktivitas ?? null,
      body.id_jenis_dokumen_pendukung,
   );

   if (!periode) errors.id_periode = "Periode tidak ditemukan.";
   if (!kelompokAktivitas || kelompokAktivitas.aktif === "TIDAK" || kelompokAktivitas.jenis_aktivitas_mahasiswa.untuk_kampus_merdeka) {
      errors.id_kelompok_aktivitas_mahasiswa = "Kelompok aktivitas tidak ditemukan.";
   }
   if (!tingkatPrestasi) errors.id_tingkat_prestasi = "Tingkat prestasi tidak ditemukan.";
   if (body.id_peringkat_aktivitas && !peringkatAktivitas) errors.id_peringkat_aktivitas = "Peringkat aktivitas tidak ditemukan.";
   if (!jenisDokumen) errors.id_jenis_dokumen_pendukung = "Jenis dokumen pendukung tidak ditemukan.";

   return errors;
};

const sendValidationError = (reply: FastifyReply, errors: ValidationErrors) =>
   reply.status(400).send({
      success: false,
      message: "Validasi gagal",
      errors,
   });

/** Setiap simpan oleh mahasiswa mengembalikan status ke BELUM_DIVALIDASI agar diperiksa ulang oleh admin. */
const buildData = (body: AktivitasPrestasiBody, nim: string): AktivitasPrestasiData => ({
   id_kelompok_aktivitas_mahasiswa: body.id_kelompok_aktivitas_mahasiswa,
   id_periode: Number(body.id_periode),
   nama_aktivitas: sanitizeString(body.nama_aktivitas) ?? "",
   nama_aktivitas_en: sanitizeString(body.nama_aktivitas_en),
   id_tingkat_prestasi: Number(body.id_tingkat_prestasi),
   id_peringkat_aktivitas: body.id_peringkat_aktivitas ?? null,
   jenis_kegiatan: body.jenis_kegiatan,
   jabatan: sanitizeString(body.jabatan),
   lokasi_aktivitas: sanitizeString(body.lokasi_aktivitas),
   penyelenggara: sanitizeString(body.penyelenggara) ?? "",
   tanggal_mulai: new Date(body.tanggal_mulai),
   tanggal_selesai: new Date(body.tanggal_selesai),
   id_jenis_dokumen_pendukung: body.id_jenis_dokumen_pendukung,
   nomor_sk: sanitizeString(body.nomor_sk),
   tanggal_sk: body.tanggal_sk ? new Date(body.tanggal_sk) : null,
   valid: status_valid_aktivitas.BELUM_DIVALIDASI,
   user_modified: nim,
});

type EditableCheck =
   { ok: true; current: NonNullable<Awaited<ReturnType<typeof getStatusRepository>>> } | { ok: false; status: 404 | 409; message: string };

/** Memastikan aktivitas milik mahasiswa yang login dan belum divalidasi VALID. */
const checkEditable = async (prisma: PrismaClient, id: string, id_riwayat_pendidikan: string): Promise<EditableCheck> => {
   const current = await getStatusRepository(prisma, id, id_riwayat_pendidikan);

   if (!current) return { ok: false, status: 404, message: "Data aktivitas dan prestasi tidak ditemukan." };

   if (current.valid === status_valid_aktivitas.VALID) {
      return { ok: false, status: 409, message: "Aktivitas yang sudah divalidasi tidak dapat diubah atau dihapus." };
   }

   return { ok: true, current };
};

/** Penghapusan berkas Drive bersifat best effort: data di database tetap menjadi acuan. */
const deleteDokumenLama = async (request: FastifyRequest, link: string | null): Promise<void> => {
   if (!link) return;

   try {
      await deleteGoogleDriveFile(link);
   } catch (error) {
      request.log.error({ err: error, link }, "Gagal menghapus dokumen pendukung lama di Google Drive");
   }
};

// ---------------------------------------------------------------------------
// GET /akademik/aktivitas-dan-prestasi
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
// GET /akademik/aktivitas-dan-prestasi/form-options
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
// GET /akademik/aktivitas-dan-prestasi/:id_aktivitas_prestasi
// ---------------------------------------------------------------------------

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const params = request.params as AktivitasPrestasiParams;

   const data = await remember({
      key: await buildCacheKeyMahasiswa(request, nim),
      callback: async () => {
         const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

         if (!riwayatPendidikan) return null;

         return await getDetailRepository(prisma, params.id_aktivitas_prestasi, riwayatPendidikan.id);
      },
   });

   if (!data) return sendError(reply, 404, "Data aktivitas dan prestasi tidak ditemukan.");

   return reply.send({
      success: true,
      data,
   });
};

// ---------------------------------------------------------------------------
// POST /akademik/aktivitas-dan-prestasi
// ---------------------------------------------------------------------------

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const body = request.body as AktivitasPrestasiBody;

   const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

   if (!riwayatPendidikan) return sendError(reply, 404, "Data riwayat pendidikan tidak ditemukan.");

   const errors = await validateBody(prisma, body);

   if (Object.keys(errors).length) return sendValidationError(reply, errors);

   const created = await createRepository(prisma, {
      ...buildData(body, nim),
      id_riwayat_pendidikan: riwayatPendidikan.id,
      tanggal_pengajuan: getTanggalHariIni(),
   });

   await invalidateCache(nim);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: created,
   });
};

// ---------------------------------------------------------------------------
// PUT /akademik/aktivitas-dan-prestasi/:id_aktivitas_prestasi
// ---------------------------------------------------------------------------

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const params = request.params as AktivitasPrestasiParams;
   const body = request.body as AktivitasPrestasiBody;

   const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

   if (!riwayatPendidikan) return sendError(reply, 404, "Data riwayat pendidikan tidak ditemukan.");

   const editable = await checkEditable(prisma, params.id_aktivitas_prestasi, riwayatPendidikan.id);

   if (!editable.ok) return sendError(reply, editable.status, editable.message);

   const errors = await validateBody(prisma, body);

   if (Object.keys(errors).length) return sendValidationError(reply, errors);

   const updated = await updateRepository(prisma, params.id_aktivitas_prestasi, buildData(body, nim));

   await invalidateCache(nim);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
      data: updated,
   });
};

// ---------------------------------------------------------------------------
// DELETE /akademik/aktivitas-dan-prestasi/:id_aktivitas_prestasi
// ---------------------------------------------------------------------------

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const params = request.params as AktivitasPrestasiParams;

   const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

   if (!riwayatPendidikan) return sendError(reply, 404, "Data riwayat pendidikan tidak ditemukan.");

   const editable = await checkEditable(prisma, params.id_aktivitas_prestasi, riwayatPendidikan.id);

   if (!editable.ok) return sendError(reply, editable.status, editable.message);

   await deleteRepository(prisma, params.id_aktivitas_prestasi);

   await invalidateCache(nim);

   // Berkas dihapus setelah data terhapus agar data tidak kehilangan lampiran bila penghapusan gagal.
   await deleteDokumenLama(request, editable.current.link_dokumen_pendukung);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

// ---------------------------------------------------------------------------
// POST /akademik/aktivitas-dan-prestasi/:id_aktivitas_prestasi/upload-dokumen
// ---------------------------------------------------------------------------

export const uploadDokumenService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const params = request.params as AktivitasPrestasiParams;

   const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

   if (!riwayatPendidikan) return sendError(reply, 404, "Data riwayat pendidikan tidak ditemukan.");

   const editable = await checkEditable(prisma, params.id_aktivitas_prestasi, riwayatPendidikan.id);

   if (!editable.ok) return sendError(reply, editable.status, editable.message);

   const data = await request.file();

   if (!data) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { nama_dokumen_pendukung: "Tidak ada berkas yang diunggah." },
      });
   }

   let validatedUpload: ValidatedUpload;

   try {
      validatedUpload = await readAndValidateUpload(data);
   } catch (error) {
      if (error instanceof UploadValidationError) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { nama_dokumen_pendukung: error.message },
         });
      }

      throw error;
   }

   const drive = getDrive();

   const uploadedFile = await uploadFileToGoogleDrive({
      drive,
      file: Readable.from(validatedUpload.buffer),
      filename: validatedUpload.filename,
      mimeType: validatedUpload.mimeType,
      folderId: silahStorage.kemahasiswaan.aktivitas["aktivitas-dan-prestasi"],
   });

   let updated: Awaited<ReturnType<typeof uploadDokumenRepository>>;

   try {
      // Dokumen baru berarti pengajuan perlu diperiksa ulang oleh admin.
      updated = await uploadDokumenRepository(prisma, params.id_aktivitas_prestasi, {
         nama_dokumen_pendukung: validatedUpload.origFileName,
         link_dokumen_pendukung: uploadedFile.viewLink,
         valid: status_valid_aktivitas.BELUM_DIVALIDASI,
         user_modified: nim,
      });
   } catch (error) {
      // Berkas yang sudah terunggah dibuang agar tidak menjadi berkas yatim di Drive.
      await deleteDokumenLama(request, uploadedFile.viewLink);
      throw error;
   }

   await invalidateCache(nim);

   // Berkas lama dihapus setelah berkas baru tersimpan agar data tidak kehilangan lampiran bila upload gagal.
   await deleteDokumenLama(request, editable.current.link_dokumen_pendukung);

   return reply.send({
      success: true,
      message: "Dokumen pendukung berhasil diunggah.",
      data: updated,
   });
};
