import { FastifyReply, FastifyRequest } from "fastify";
import type { MultipartFields } from "@fastify/multipart";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   createBimbinganRepository,
   createPembimbingRepository,
   createRepository,
   deleteBimbinganRepository,
   deletePembimbingRepository,
   getAllBimbinganRepository,
   getAllPembimbingRepository,
   getAllRepository,
   getDetailBimbinganRepository,
   getDetailPembimbingRepository,
   getDetailRepository,
   getOptionsFormsBimbinganRepository,
   getOptionsFormsRepository,
   updateRepository,
   uploadFileLampiranBimbinganRepository,
   getLampiranUploadSyaratTugasAkhirRepository,
   getLampiranSyaratUjianRepository,
   getLampiranBimbinganRepository,
   deleteRepository,
   getOptionsFormsJadwalUjianRepository,
   cariRuanganJadwalUjianRepository,
   createJadwalUjianRepository,
   getAllJadwalUjianRepository,
   deleteJadwalUjianRepository,
   getJadwalExistRepository,
   getDetailJadwalUjianRepository,
   deletePengujiJadwalUjianRepository,
   updateJadwalUjianRepository,
   upsertDosenPengujiTugasAkhirRepository,
   getExistDosenPengujiRepository,
   deleteDosenPengujiRepository,
   getNilaiAkhirRepository,
   getAturanTugasAkhirRepository,
   upsertNilaiDosenPengujiRepository,
   upsertNilaiDosenPembimbingRepository,
   upsertNilaiKomponenRepository,
   updateNilaiAkhirTugasAkhirRepository,
   getKRSNilaiAkhirRepository,
   updateKRSDetailMahasiswaRepository,
   getKRSNilaiAkhirFinalRepository,
} from "./repository";
import { bacaKeputusan, BimbinganDilihat, Keputusan, KeputusanDilihat } from "./aturan";
import {
   getKeputusanBimbinganRepository,
   getSyaratMilikTugasAkhirRepository,
   getSyaratTugasAkhirRepository,
   putuskanLampiranRepository,
   simpanLampiranRepository,
   ubahBimbinganRepository,
} from "./pemeriksaan";
import { getAturanMilikTugasAkhirRepository, getTahapAturanRepository, PESAN_TAHAP_ATURAN_LAIN, tahapMilikAturanRepository } from "./tahap";
import { GetAllFilter, GetOptionsFormsTahapFilter, PayloadNilaiAkhir } from "./schema";
import { TugasAkhirPayload } from "../../../../../types/tugas_akhir";
import { encode } from "html-entities";
import { sanitizeString } from "../../../../common/helper";
import { StatusTugasAkhir } from "../../../../../types/status_tugas_akhir";
import { DosenPembimbingTaPayload } from "../../../../../types/dosen_pembimbing_ta";
import { KonsultasiBimbinganTaPayload } from "../../../../../types/konsultasi_bimbingan_ta";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { bacaGoogleDriveFile, drive, extractGoogleDriveFileId, uploadFileToGoogleDrive } from "../../../../lib/google-drive";
import { Readable } from "node:stream";
import { readAndValidateUpload, UploadValidationError } from "../../../../lib/upload";
import { silahStorage } from "../../../../lib/google-folder";
import { DosenPengujiTaPayload } from "../../../../../types/dosen_penguji_ta";
import { JadwalUjianTaPayload } from "../../../../../types/jadwal_ujian_ta";
import { ModaPelaksanaan } from "../../../../../types/moda_pelaksanaan";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import "dayjs/locale/id";
import { jenis_komposisi_nilai_ta, JenisKomposisiNilaiTa } from "../../../../../types/jenis_komposisi_nilai_ta";
import { StatusKrs } from "../../../../../types/status_krs";
import { LulusMatkul } from "../../../../../types/lulus_matkul";

dayjs.locale("id");
dayjs.extend(utc);

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & GetAllFilter;

   const take = Number(query.limit);
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
      cakupan: request.cakupanProdi,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

const tolakTanpaCatatan = (reply: FastifyReply) =>
   reply.code(400).send({
      success: false,
      message: "Validasi gagal",
      errors: { catatan: "Catatan wajib diisi." },
   });

const PESAN_KEPUTUSAN_LAIN = "Hasil pemeriksaan sudah diubah pemeriksa lain. Muat ulang halaman lalu periksa kembali.";

const PESAN_BIMBINGAN_BERUBAH = "Isi catatan bimbingan ini baru saja diubah. Muat ulang halaman lalu periksa kembali.";

/** Cache dihapus agar muat ulang menampilkan data terbaru. */
const tolakBimbinganUsang = async (prisma: PrismaClient, reply: FastifyReply, id: string, dilihat: BimbinganDilihat) => {
   const terbaru = await getKeputusanBimbinganRepository(prisma, id);

   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   if (!terbaru) return reply.code(404).send({ success: false, message: "Data konsultasi bimbingan tidak ditemukan." });

   const keputusanSama = terbaru.disetujui === dilihat.nilai && terbaru.catatan === dilihat.catatan;

   return reply.code(409).send({
      success: false,
      message: keputusanSama ? PESAN_BIMBINGAN_BERUBAH : PESAN_KEPUTUSAN_LAIN,
   });
};

export const updateLampiranSyaratUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as {
      id_tugas_akhir: string;
      id_syarat_tugas_akhir: string;
      file_name: string;
      sebelumnya: KeputusanDilihat;
      keputusan: Keputusan;
      catatan?: string | null;
   };
   const hasil = bacaKeputusan(body.keputusan, body.catatan);

   if (!hasil) return tolakTanpaCatatan(reply);

   const jumlah = await putuskanLampiranRepository(
      prisma,
      body,
      body.sebelumnya,
      hasil,
      body.keputusan === "BATAL",
      request.user?.preferred_username,
   );

   if (jumlah === 0) {
      const lampiran = await getLampiranSyaratUjianRepository(prisma, body.id_tugas_akhir, body.id_syarat_tugas_akhir);

      const pesan =
         lampiran?.file_name === body.file_name
            ? PESAN_KEPUTUSAN_LAIN
            : "Berkas baru saja diganti mahasiswa. Muat ulang lalu periksa kembali.";

      // Daftar yang tampil sudah usang; cache dihapus agar muat ulang menampilkan berkas terbaru.
      await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

      return reply.code(lampiran ? 409 : 404).send({
         success: false,
         message: lampiran ? pesan : "Lampiran syarat ujian tidak ditemukan.",
      });
   }

   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Hasil pemeriksaan berhasil disimpan.",
      data: {
         id_tugas_akhir: body.id_tugas_akhir,
         id_syarat_tugas_akhir: body.id_syarat_tugas_akhir,
         is_valid: hasil.nilai,
         catatan: hasil.catatan,
      },
   });
};

export const putuskanBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_konsultasi_bimbingan_ta: string };
   const body = request.body as { keputusan: Keputusan; catatan?: string | null; sebelumnya: BimbinganDilihat };
   const hasil = bacaKeputusan(body.keputusan, body.catatan);

   if (!hasil) return tolakTanpaCatatan(reply);

   const jumlah = await ubahBimbinganRepository(prisma, params.id_konsultasi_bimbingan_ta, body.sebelumnya, {
      disetujui: hasil.nilai,
      catatan: hasil.catatan,
      user_modified: request.user?.preferred_username,
   });

   if (jumlah === 0) return await tolakBimbinganUsang(prisma, reply, params.id_konsultasi_bimbingan_ta, body.sebelumnya);

   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Hasil pemeriksaan berhasil disimpan.",
   });
};

export const getOptionsFormsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

const tolakTahap = (reply: FastifyReply) =>
   reply.status(400).send({
      success: false,
      message: PESAN_TAHAP_ATURAN_LAIN,
      errors: { id_tahap_aturan_tugas_akhir: PESAN_TAHAP_ATURAN_LAIN },
   });

const TIPE_BERKAS: Record<string, string> = {
   pdf: "application/pdf",
   jpg: "image/jpeg",
   jpeg: "image/jpeg",
   png: "image/png",
   docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
   xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

type Lampiran = { file_name: string | null; view_link: string | null; download_link: string | null };

/** Berkas dikirim lewat server karena folder Drive tidak terbuka untuk operator. */
const kirimBerkas = async (reply: FastifyReply, lampiran: Lampiran | null) => {
   const fileId = extractGoogleDriveFileId(lampiran?.view_link) ?? extractGoogleDriveFileId(lampiran?.download_link);
   const isi = fileId ? await bacaGoogleDriveFile(fileId) : null;

   if (!isi) {
      return reply.status(404).send({ success: false, message: "Berkas tidak ditemukan." });
   }

   const ekstensi = lampiran?.file_name?.split(".").pop()?.toLowerCase() ?? "";

   return reply
      .header("Cache-Control", "private, no-store")
      .header("X-Content-Type-Options", "nosniff")
      .type(TIPE_BERKAS[ekstensi] ?? "application/octet-stream")
      .send(isi);
};

export const bukaBerkasSyaratUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_tugas_akhir, id_syarat_tugas_akhir } = request.query as { id_tugas_akhir: string; id_syarat_tugas_akhir: string };

   return await kirimBerkas(reply, await getLampiranSyaratUjianRepository(prisma, id_tugas_akhir, id_syarat_tugas_akhir));
};

export const bukaBerkasBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_konsultasi_bimbingan_ta } = request.params as { id_konsultasi_bimbingan_ta: string };

   return await kirimBerkas(reply, await getLampiranBimbinganRepository(prisma, id_konsultasi_bimbingan_ta));
};

const tugasAkhirTidakAda = (reply: FastifyReply) => reply.status(404).send({ success: false, message: "Tugas akhir tidak ditemukan." });

/** Tidak di-cache: pilihan yang basi setelah aturan berubah akan ditolak saat disimpan. */
export const getOptionsFormsTahapService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_tugas_akhir, id_riwayat_pendidikan } = request.query as GetOptionsFormsTahapFilter;

   const id_aturan_tugas_akhir = id_tugas_akhir
      ? await getAturanMilikTugasAkhirRepository(prisma, id_tugas_akhir)
      : await getAturanTugasAkhirRepository(prisma, id_riwayat_pendidikan ?? "");

   return reply.send({
      success: true,
      data: id_aturan_tugas_akhir ? await getTahapAturanRepository(prisma, id_aturan_tugas_akhir) : [],
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as TugasAkhirPayload;

   const id_aturan_tugas_akhir = await getAturanTugasAkhirRepository(prisma, body.id_riwayat_pendidikan);

   if (!id_aturan_tugas_akhir) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { id_riwayat_pendidikan: "Aturan tugas akhir untuk mahasiswa ini belum diatur." },
      });
   }

   if (!(await tahapMilikAturanRepository(prisma, body.id_tahap_aturan_tugas_akhir, id_aturan_tugas_akhir))) return tolakTahap(reply);

   const createRepo = await createRepository(prisma, {
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      judul: encode(sanitizeString(body.judul) ?? ""),
      judul_en: encode(sanitizeString(body.judul_en) ?? ""),
      topik: sanitizeString(body.topik) ?? "",
      topik_en: sanitizeString(body.topik_en) ?? "",
      tanggal_pengajuan: new Date(body.tanggal_pengajuan),
      tanggal_mulai: new Date(body.tanggal_mulai),
      tanggal_sk: body.tanggal_sk ? new Date(body.tanggal_sk) : undefined,
      id_periode_mulai: body.id_periode_mulai,
      id_tahap_aturan_tugas_akhir: body.id_tahap_aturan_tugas_akhir,
      abstrak: encode(sanitizeString(body.abstrak) ?? ""),
      tanggal_selesai: body.tanggal_selesai ? new Date(body.tanggal_selesai) : undefined,
      nomor_sk: sanitizeString(body.nomor_sk) ?? "",
      id_periode_selesai: body.id_periode_selesai,
      status: body.status as StatusTugasAkhir,
      link_berkas_tugas_akhir: "",
      user_modified: username,
      id_aturan_tugas_akhir,
   });
   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: {
         id: createRepo?.id,
      },
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_tugas_akhir: string };
   const username = request.user?.preferred_username;
   const body = request.body as TugasAkhirPayload;

   const id_aturan_tugas_akhir = await getAturanMilikTugasAkhirRepository(prisma, params.id_tugas_akhir);

   if (!id_aturan_tugas_akhir) return tugasAkhirTidakAda(reply);
   if (!(await tahapMilikAturanRepository(prisma, body.id_tahap_aturan_tugas_akhir, id_aturan_tugas_akhir))) return tolakTahap(reply);

   await updateRepository(prisma, params.id_tugas_akhir, {
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      judul: encode(sanitizeString(body.judul) ?? ""),
      judul_en: encode(sanitizeString(body.judul_en) ?? ""),
      topik: sanitizeString(body.topik) ?? "",
      topik_en: sanitizeString(body.topik_en) ?? "",
      tanggal_pengajuan: new Date(body.tanggal_pengajuan),
      tanggal_mulai: new Date(body.tanggal_mulai),
      tanggal_sk: body.tanggal_sk ? new Date(body.tanggal_sk) : undefined,
      id_periode_mulai: body.id_periode_mulai,
      id_tahap_aturan_tugas_akhir: body.id_tahap_aturan_tugas_akhir,
      abstrak: encode(sanitizeString(body.abstrak) ?? ""),
      tanggal_selesai: body.tanggal_selesai ? new Date(body.tanggal_selesai) : undefined,
      nomor_sk: sanitizeString(body.nomor_sk) ?? "",
      id_periode_selesai: body.id_periode_selesai,
      status: body.status as StatusTugasAkhir,
      link_berkas_tugas_akhir: "",
      user_modified: username,
      nilai_akhir: body.nilai_akhir,
      id_aturan_tugas_akhir,
   });
   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_tugas_akhir: string };

   await deleteRepository(prisma, params.id_tugas_akhir);
   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as DosenPembimbingTaPayload;

   await createPembimbingRepository(prisma, {
      nip: sanitizeString(body.nip) ?? "",
      nama: sanitizeString(body.nama) ?? "",
      id_tugas_akhir: body.id_tugas_akhir,
      pembimbing_ke: body.pembimbing_ke,
      user_modified: username,
   });
   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const getAllPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllPembimbingRepository(prisma, query.id_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const deletePembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_dosen_pembimbing_ta: string };

   await deletePembimbingRepository(prisma, params.id_dosen_pembimbing_ta);
   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_dosen_pembimbing_ta: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailPembimbingRepository(prisma, params.id_dosen_pembimbing_ta),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getAllBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllBimbinganRepository(prisma, query.id_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsFormsBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsBimbinganRepository(prisma, query.id_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as KonsultasiBimbinganTaPayload;

   const create = await createBimbinganRepository(prisma, {
      id_tugas_akhir: body.id_tugas_akhir,
      id_dosen_pembimbing_ta: body.id_dosen_pembimbing_ta,
      topik: encode(sanitizeString(body.topik) ?? ""),
      tanggal_bimbingan: new Date(body.tanggal_bimbingan),
      disetujui: body.disetujui ?? "TIDAK",
      deskripsi: encode(sanitizeString(body.deskripsi) ?? ""),
      link_pendukung: encode(sanitizeString(body.link_pendukung) ?? ""),
      user_modified: username,
   });
   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: {
         id_konsultasi_bimbingan_ta: create?.id,
      },
   });
};

export const updateBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_konsultasi_bimbingan_ta: string };
   const username = request.user?.preferred_username;
   const body = request.body as KonsultasiBimbinganTaPayload & { sebelumnya: BimbinganDilihat };

   const jumlah = await ubahBimbinganRepository(prisma, params.id_konsultasi_bimbingan_ta, body.sebelumnya, {
      id_tugas_akhir: body.id_tugas_akhir,
      id_dosen_pembimbing_ta: body.id_dosen_pembimbing_ta,
      topik: encode(sanitizeString(body.topik) ?? ""),
      tanggal_bimbingan: new Date(body.tanggal_bimbingan),
      disetujui: body.disetujui ?? "TIDAK",
      // Catatan hanya menjelaskan penolakan.
      ...(body.disetujui === "IYA" && { catatan: null }),
      deskripsi: encode(sanitizeString(body.deskripsi) ?? ""),
      link_pendukung: encode(sanitizeString(body.link_pendukung) ?? ""),
      user_modified: username,
   });

   if (jumlah === 0) return await tolakBimbinganUsang(prisma, reply, params.id_konsultasi_bimbingan_ta, body.sebelumnya);

   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: {
         id_konsultasi_bimbingan_ta: params.id_konsultasi_bimbingan_ta,
      },
   });
};

const readMultipartField = (fields: MultipartFields, fieldname: string): string | undefined => {
   const field = fields[fieldname];
   const part = Array.isArray(field) ? field[0] : field;

   return part?.type === "field" ? String(part.value) : undefined;
};

export const uploadFileLampiranBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   try {
      const username = request.user?.preferred_username;

      const data = await request.file();

      if (!data) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { file_lampiran: "Tidak ada berkas yang diunggah." },
         });
      }

      const validatedUpload = await readAndValidateUpload(data);

      const idKonsultasiBimbinganTa = readMultipartField(data.fields, "id_konsultasi_bimbingan_ta");

      if (!idKonsultasiBimbinganTa || !UUID_PATTERN.test(idKonsultasiBimbinganTa)) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { id_konsultasi_bimbingan_ta: "id_konsultasi_bimbingan_ta tidak valid." },
         });
      }

      const bimbingan = await getDetailBimbinganRepository(prisma, idKonsultasiBimbinganTa);

      if (!bimbingan) {
         return reply.status(404).send({
            success: false,
            message: "Data konsultasi bimbingan tidak ditemukan.",
         });
      }

      const uploadedFile = await uploadFileToGoogleDrive({
         drive,
         file: Readable.from(validatedUpload.buffer),
         filename: validatedUpload.filename,
         mimeType: validatedUpload.mimeType,
         folderId: silahStorage.perkuliahan.dataTugasAkhir.daftar.bimbingan,
      });

      try {
         await uploadFileLampiranBimbinganRepository(prisma, {
            id_konsultasi_bimbingan_ta: idKonsultasiBimbinganTa,
            file_name: uploadedFile.name,
            view_link: uploadedFile.viewLink,
            download_link: uploadedFile.downloadLink,
            user_modified: username,
         });
      } catch (error) {
         // Hapus berkas di Drive jika penyimpanan database gagal.
         await drive.files
            .delete({
               fileId: uploadedFile.id,
               supportsAllDrives: true,
            })
            .catch((err: unknown) => {
               request.log.error(
                  { err, fileId: uploadedFile.id },
                  "Gagal menghapus berkas Google Drive setelah penyimpanan lampiran gagal",
               );
            });

         throw error;
      }

      await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

      // Kembalikan respons sukses ke client
      return reply.code(200).send({
         success: true,
         message: "Berkas berhasil diunggah ke Google Drive.",
      });
   } catch (error) {
      if (error instanceof UploadValidationError) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { file_lampiran: error.message },
         });
      }

      request.log.error({ err: error }, "Gagal mengunggah lampiran bimbingan");

      return reply.code(500).send({
         success: false,
         message: "Gagal mengunggah berkas ke Google Drive.",
      });
   }
};

export const uploadFileLampiranSyaratUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   try {
      const username = request.user?.preferred_username;

      const data = await request.file();

      if (!data) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { file_lampiran: "Tidak ada berkas yang diunggah." },
         });
      }

      const validatedUpload = await readAndValidateUpload(data);

      const idTugasAkhir = String(readMultipartField(data.fields, "id_tugas_akhir") ?? "");
      const idSyaratTugasAkhir = String(readMultipartField(data.fields, "id_syarat_tugas_akhir") ?? "");

      if (!UUID_PATTERN.test(idTugasAkhir)) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { id_tugas_akhir: "id_tugas_akhir tidak valid." },
         });
      }

      if (!UUID_PATTERN.test(idSyaratTugasAkhir)) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { id_syarat_tugas_akhir: "id_syarat_tugas_akhir tidak valid." },
         });
      }

      const syaratTugasAkhir = await getSyaratMilikTugasAkhirRepository(prisma, idTugasAkhir, idSyaratTugasAkhir);

      if (!syaratTugasAkhir) {
         return reply.status(404).send({
            success: false,
            message: "Data syarat tugas akhir tidak ditemukan.",
         });
      }

      const existingLampiran = await getLampiranSyaratUjianRepository(prisma, idTugasAkhir, idSyaratTugasAkhir);

      const uploadedFile = await uploadFileToGoogleDrive({
         drive,
         file: Readable.from(validatedUpload.buffer),
         filename: validatedUpload.filename,
         mimeType: validatedUpload.mimeType,
         folderId: silahStorage.perkuliahan.dataTugasAkhir.daftar.syaratUjian,
      });

      try {
         await simpanLampiranRepository(prisma, {
            id_tugas_akhir: idTugasAkhir,
            id_syarat_tugas_akhir: idSyaratTugasAkhir,
            file_name: uploadedFile.name,
            view_link: uploadedFile.viewLink,
            download_link: uploadedFile.downloadLink,
            user_modified: username,
         });
      } catch (error) {
         // Hapus berkas di Drive jika penyimpanan database gagal.
         await drive.files
            .delete({
               fileId: uploadedFile.id,
               supportsAllDrives: true,
            })
            .catch((err: unknown) => {
               request.log.error(
                  { err, fileId: uploadedFile.id },
                  "Gagal menghapus berkas Google Drive setelah penyimpanan lampiran syarat ujian gagal",
               );
            });

         throw error;
      }

      // Berkas lama dihapus hanya jika berkas baru benar-benar berbeda dari berkas sebelumnya.
      if (existingLampiran && existingLampiran.file_name !== uploadedFile.name) {
         const oldFileId = extractGoogleDriveFileId(existingLampiran.view_link) ?? extractGoogleDriveFileId(existingLampiran.download_link);

         if (oldFileId) {
            await drive.files.delete({ fileId: oldFileId, supportsAllDrives: true }).catch((err: unknown) => {
               request.log.error(
                  { err, fileId: oldFileId },
                  "Gagal menghapus berkas Google Drive lama setelah mengganti lampiran syarat ujian",
               );
            });
         }
      }

      await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

      return reply.code(200).send({
         success: true,
         message: "Berkas berhasil diunggah ke Google Drive.",
      });
   } catch (error) {
      if (error instanceof UploadValidationError) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { file_lampiran: error.message },
         });
      }

      request.log.error({ err: error }, "Gagal mengunggah lampiran syarat ujian");

      return reply.code(500).send({
         success: false,
         message: "Gagal mengunggah berkas ke Google Drive.",
      });
   }
};

export const deleteBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_konsultasi_bimbingan_ta: string };

   try {
      await deleteBimbinganRepository(prisma, params.id_konsultasi_bimbingan_ta);
   } catch (error) {
      request.log.error({ err: error, id: params.id_konsultasi_bimbingan_ta }, "Gagal menghapus bimbingan beserta lampirannya");

      return reply.code(500).send({
         success: false,
         message: "Gagal menghapus data konsultasi bimbingan.",
      });
   }

   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_konsultasi_bimbingan_ta: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailBimbinganRepository(prisma, params.id_konsultasi_bimbingan_ta),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getSyaratTugasAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getSyaratTugasAkhirRepository(prisma, query.id_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getLampiranUploadSyaratTugasAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getLampiranUploadSyaratTugasAkhirRepository(prisma, query.id_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsFormsJadwalUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsJadwalUjianRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const cariRuanganJadwalUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { keyword: string };

   const data = await cariRuanganJadwalUjianRepository(prisma, sanitizeString(query.keyword) ?? "");

   return reply.send({
      success: true,
      data,
   });
};

export const createJadwalUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as JadwalUjianTaPayload & {
      dosen_penguji: DosenPengujiTaPayload[];
   };

   const id_aturan_tugas_akhir = await getAturanMilikTugasAkhirRepository(prisma, body.id_tugas_akhir);

   if (!id_aturan_tugas_akhir) return tugasAkhirTidakAda(reply);
   if (!(await tahapMilikAturanRepository(prisma, body.id_tahap_aturan_tugas_akhir, id_aturan_tugas_akhir))) return tolakTahap(reply);

   const tanggalUjian = body.tanggal_ujian ? new Date(body.tanggal_ujian) : undefined;
   const waktuMulai = body.waktu_mulai || undefined;
   const waktuSelesai = body.waktu_selesai || undefined;
   const idRuangKuliah = body.id_ruang_kuliah ? body.id_ruang_kuliah : null;

   // Cek jadwal bentrok hanya jika ujian dilaksanakan secara luring dan memiliki ruangan serta waktu/tanggal valid
   if (body.jenis_ruangan === "LURING" && idRuangKuliah && tanggalUjian && waktuMulai && waktuSelesai) {
      const { bentrokUjianTa, bentrokKelas } = await getJadwalExistRepository(
         prisma,
         idRuangKuliah,
         tanggalUjian,
         waktuSelesai,
         waktuMulai,
      );

      if (bentrokUjianTa.length > 0 || bentrokKelas.length > 0) {
         const konflik: string[] = [];

         bentrokUjianTa.forEach((item) => {
            const nim = item.tugas_akhir?.riwayat_pendidikan?.nim;
            const nama = item.tugas_akhir?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa;
            const waktuMulaiFmt = item.jam_mulai?.waktu ? dayjs.utc(item.jam_mulai.waktu).format("HH:mm") : String(item.waktu_mulai);
            const waktuSelesaiFmt = item.jam_selesai?.waktu
               ? dayjs.utc(item.jam_selesai.waktu).format("HH:mm")
               : String(item.waktu_selesai);
            konflik.push(
               `Jadwal Ujian TA (ID: ${item.id}) - ${nim ? `${nim} - ` : ""}${nama ?? ""} | ${dayjs(item.tanggal_ujian).format("DD-MM-YYYY")} ${waktuMulaiFmt}-${waktuSelesaiFmt}`,
            );
         });

         bentrokKelas.forEach((item) => {
            const waktuMulaiFmt = item.jam_mulai?.waktu ? dayjs.utc(item.jam_mulai.waktu).format("HH:mm") : String(item.id_jam_mulai);
            const waktuSelesaiFmt = item.jam_selesai?.waktu
               ? dayjs.utc(item.jam_selesai.waktu).format("HH:mm")
               : String(item.id_jam_selesai);
            const mkKode = item.kelas_kuliah?.matakuliah?.kode;
            const mkNama = item.kelas_kuliah?.matakuliah?.nama;
            const namaKelas = item.kelas_kuliah?.nama;
            const prodi = item.kelas_kuliah?.program_studi?.nama ?? "";
            konflik.push(
               `Kelas Kuliah (ID: ${item.id}, Sesi: ${item.sesi.toString()}) - ${mkKode ? `${mkKode} - ` : ""}${mkNama ?? namaKelas ?? ""} (${prodi}) | ${dayjs(item.tanggal).format("DD-MM-YYYY")} ${waktuMulaiFmt}-${waktuSelesaiFmt}`,
            );
         });

         return reply.code(409).send({
            success: false,
            message: "Jadwal bentrok dengan jadwal yang sudah ada di ruangan yang sama.",
            errors: {
               id_ruang_kuliah: konflik?.[0] ?? "",
            },
         });
      }
   }

   await prisma.$transaction(async (tx) => {
      const create = await createJadwalUjianRepository(tx as PrismaClient, {
         id_tugas_akhir: body.id_tugas_akhir,
         tanggal_ujian: body.tanggal_ujian ? new Date(body.tanggal_ujian) : undefined,
         id_tahap_aturan_tugas_akhir: body.id_tahap_aturan_tugas_akhir,
         jenis_ruangan: body.jenis_ruangan as ModaPelaksanaan,
         id_ruang_kuliah: body.id_ruang_kuliah ?? null,
         mengulang: body.mengulang as IyaTidak,
         url_ujian: sanitizeString(body.url_ujian) ?? "",
         user_modified: username,
         waktu_mulai: body.waktu_mulai,
         waktu_selesai: body.waktu_selesai,
      });

      const existDosenPenguji = await getExistDosenPengujiRepository(tx as PrismaClient, {
         id_tugas_akhir: body.id_tugas_akhir,
         id_jadwal_ujian_ta: Number(create?.id),
      });

      const payloadDosenPenguji =
         body?.dosen_penguji?.map((item) => ({
            id_tugas_akhir: body.id_tugas_akhir,
            id_jadwal_ujian_ta: Number(create?.id),
            nip: sanitizeString(item.nip) ?? "",
            nama: sanitizeString(item.nama) ?? "",
            penguji_ke: Number(item.penguji_ke),
            user_modified: username,
         })) ?? [];

      // Ambil NIP dosen penguji yang masih dikirim oleh frontend.
      const nipPayload = payloadDosenPenguji.map((item) => item.nip);

      // Hapus dosen penguji yang sudah tidak ada dalam payload.
      await deleteDosenPengujiRepository(tx as PrismaClient, {
         id_tugas_akhir: body.id_tugas_akhir,
         id_jadwal_ujian_ta: Number(create?.id),
         nip: nipPayload,
      });

      await upsertDosenPengujiTugasAkhirRepository(tx as PrismaClient, payloadDosenPenguji);
   });

   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateJadwalUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jadwal_ujian_ta: number };
   const username = request.user?.preferred_username;
   const body = request.body as JadwalUjianTaPayload & {
      dosen_penguji: DosenPengujiTaPayload[];
   };

   const tanggalUjian = body.tanggal_ujian ? new Date(body.tanggal_ujian) : undefined;
   const waktuMulai = body.waktu_mulai || undefined;
   const waktuSelesai = body.waktu_selesai || undefined;
   const idRuangKuliah = body.id_ruang_kuliah ? body.id_ruang_kuliah : null;

   // Cek jadwal bentrok hanya jika ujian dilaksanakan secara luring dan memiliki ruangan serta waktu/tanggal valid
   if (body.jenis_ruangan === "LURING" && idRuangKuliah && tanggalUjian && waktuMulai && waktuSelesai) {
      const { bentrokUjianTa, bentrokKelas } = await getJadwalExistRepository(
         prisma,
         idRuangKuliah,
         tanggalUjian,
         waktuSelesai,
         waktuMulai,
         params.id_jadwal_ujian_ta,
      );

      if (bentrokUjianTa.length > 0 || bentrokKelas.length > 0) {
         const konflik: string[] = [];

         bentrokUjianTa.forEach((item) => {
            const nim = item.tugas_akhir?.riwayat_pendidikan?.nim;
            const nama = item.tugas_akhir?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa;
            const waktuMulaiFmt = item.jam_mulai?.waktu ? dayjs.utc(item.jam_mulai.waktu).format("HH:mm") : String(item.waktu_mulai);
            const waktuSelesaiFmt = item.jam_selesai?.waktu
               ? dayjs.utc(item.jam_selesai.waktu).format("HH:mm")
               : String(item.waktu_selesai);
            konflik.push(
               `Jadwal Ujian TA (ID: ${item.id}) - ${nim ? `${nim} - ` : ""}${nama ?? ""} | ${dayjs(item.tanggal_ujian).format("DD-MM-YYYY")} ${waktuMulaiFmt}-${waktuSelesaiFmt}`,
            );
         });

         bentrokKelas.forEach((item) => {
            const waktuMulaiFmt = item.jam_mulai?.waktu ? dayjs.utc(item.jam_mulai.waktu).format("HH:mm") : String(item.id_jam_mulai);
            const waktuSelesaiFmt = item.jam_selesai?.waktu
               ? dayjs.utc(item.jam_selesai.waktu).format("HH:mm")
               : String(item.id_jam_selesai);
            const mkKode = item.kelas_kuliah?.matakuliah?.kode;
            const mkNama = item.kelas_kuliah?.matakuliah?.nama;
            const namaKelas = item.kelas_kuliah?.nama;
            const prodi = item.kelas_kuliah?.program_studi?.nama ?? "";
            konflik.push(
               `Kelas Kuliah (ID: ${item.id}, Sesi: ${item.sesi.toString()}) - ${mkKode ? `${mkKode} - ` : ""}${mkNama ?? namaKelas ?? ""} (${prodi}) | ${dayjs(item.tanggal).format("DD-MM-YYYY")} ${waktuMulaiFmt}-${waktuSelesaiFmt}`,
            );
         });

         return reply.code(409).send({
            success: false,
            message: "Jadwal bentrok dengan jadwal yang sudah ada di ruangan yang sama.",
            errors: {
               id_ruang_kuliah: konflik?.[0] ?? "",
            },
         });
      }
   }

   await prisma.$transaction(async (tx) => {
      const create = await updateJadwalUjianRepository(tx as PrismaClient, params.id_jadwal_ujian_ta, {
         id_tugas_akhir: body.id_tugas_akhir,
         tanggal_ujian: body.tanggal_ujian ? new Date(body.tanggal_ujian) : undefined,
         id_tahap_aturan_tugas_akhir: body.id_tahap_aturan_tugas_akhir,
         jenis_ruangan: body.jenis_ruangan as ModaPelaksanaan,
         id_ruang_kuliah: body.id_ruang_kuliah ?? null,
         mengulang: body.mengulang as IyaTidak,
         url_ujian: sanitizeString(body.url_ujian) ?? "",
         user_modified: username,
         waktu_mulai: body.waktu_mulai,
         waktu_selesai: body.waktu_selesai,
      });

      const payloadDosenPenguji =
         body?.dosen_penguji?.map((item) => ({
            id_tugas_akhir: body.id_tugas_akhir,
            id_jadwal_ujian_ta: Number(create?.id),
            nip: sanitizeString(item.nip) ?? "",
            nama: sanitizeString(item.nama) ?? "",
            penguji_ke: Number(item.penguji_ke),
            user_modified: username,
         })) ?? [];

      await upsertDosenPengujiTugasAkhirRepository(tx as PrismaClient, payloadDosenPenguji);
   });

   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const getAllJadwalUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllJadwalUjianRepository(prisma, query.id_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const deleteJadwalUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jadwal_ujian_ta: number };

   await deleteJadwalUjianRepository(prisma, params.id_jadwal_ujian_ta);
   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus",
   });
};

export const getDetailJadwalUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jadwal_ujian_ta: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailJadwalUjianRepository(prisma, params.id_jadwal_ujian_ta),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const deletePengujiJadwalUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_dosen_penguji_ta: string };

   await deletePengujiJadwalUjianRepository(prisma, params.id_dosen_penguji_ta);
   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getNilaiAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getNilaiAkhirRepository(prisma, query.id_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitNilaiAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as PayloadNilaiAkhir;

   // Bobot komponen (per jenis) dan bobot unsur diambil dari aturan tugas akhir, bukan dari kiriman client.
   const aturan = await getNilaiAkhirRepository(prisma, body.id_tugas_akhir);
   const komponenNilai = aturan?.aturan_tugas_akhir?.komponen_komposisi_nilai_ta ?? [];
   const komposisiNilai = aturan?.aturan_tugas_akhir?.komposisi_nilai_tugas_akhir ?? [];

   if (komponenNilai.length === 0 || komposisiNilai.length === 0) {
      return reply.code(400).send({
         success: false,
         message: "Komposisi nilai pada aturan tugas akhir belum dikonfigurasi.",
      });
   }

   const bobotKomponen = (jenis: JenisKomposisiNilaiTa) => Number(komponenNilai.find((item) => item.jenis === jenis)?.persentase) || 0;

   const bobotKomposisi = new Map<string, number>(komposisiNilai.map((item) => [item.id, Number(item.persentase) || 0] as const));

   const payloadNilaiPenguji = body.nilai_akhir.penguji.flatMap((penguji) => {
      return penguji.dosen_penilai.map((dp) => {
         const id_komposisi_nilai_tugas_akhir = dp.nilai_dosen.id_komposisi_nilai_tugas_akhir;

         return {
            id_dosen_penguji_ta: dp.nilai_dosen.id_dosen_penguji_ta,
            id_komposisi_nilai_tugas_akhir,
            persentase: bobotKomposisi.get(id_komposisi_nilai_tugas_akhir) ?? 0,
            nilai: Number(dp.nilai_dosen.nilai),
            user_modified: username,
         };
      });
   });

   const payloadNilaiPembimbing = body.nilai_akhir.pembimbing.flatMap((pembimbing) => {
      return pembimbing.dosen_penilai.map((dp) => {
         const id_komposisi_nilai_tugas_akhir = dp.nilai_dosen.id_komposisi_nilai_tugas_akhir;

         return {
            id_dosen_pembimbing_ta: dp.nilai_dosen.id_dosen_pembimbing_ta,
            id_komposisi_nilai_tugas_akhir,
            persentase: bobotKomposisi.get(id_komposisi_nilai_tugas_akhir) ?? 0,
            nilai: Number(dp.nilai_dosen.nilai),
            user_modified: username,
         };
      });
   });

   // Enum jenis_komposisi_nilai_ta hanya berisi PENGUJI dan PEMBIMBING,
   // jadi komponen nilai disusun manual, bukan dari seluruh key body.nilai_akhir.
   const payloadNilaiKomponen = (
      [
         {
            jenis: jenis_komposisi_nilai_ta.PENGUJI,
            nilai: payloadNilaiPenguji,
            jumlahDosen: new Set(payloadNilaiPenguji.map((item) => item.id_dosen_penguji_ta)).size,
         },
         {
            jenis: jenis_komposisi_nilai_ta.PEMBIMBING,
            nilai: payloadNilaiPembimbing,
            jumlahDosen: new Set(payloadNilaiPembimbing.map((item) => item.id_dosen_pembimbing_ta)).size,
         },
      ] as const
   ).map(({ jenis, nilai, jumlahDosen }) => {
      // Rerata = rata-rata nilai berbobot seluruh dosen pada jenis ini.
      const rerata = jumlahDosen
         ? nilai.reduce((total, item) => {
              const totalNilai = Number(item.nilai) || 0;
              const bobotUnsur = Number(item.persentase) || 0;

              return total + (totalNilai * bobotUnsur) / 100;
           }, 0) / jumlahDosen
         : 0;

      const bobot = bobotKomponen(jenis);

      return {
         id_tugas_akhir: body.id_tugas_akhir,
         jenis,
         rerata,
         nilai_total: (bobot * rerata) / 100,
         user_modified: username,
      };
   });

   const nilai_akhir = payloadNilaiKomponen.reduce((total, item) => total + (Number(item.nilai_total) || 0), 0);

   const krs = await getKRSNilaiAkhirRepository(prisma, {
      id_jenis_aktivitas_mahasiswa: body.nilai_akhir.id_jenis_aktivitas_mahasiswa,
      id_riwayat_pendidikan: body.nilai_akhir.id_riwayat_pendidikan,
      id_tahun_kurikulum: body.nilai_akhir.id_tahun_kurikulum,
      id_program_studi: body.nilai_akhir.id_program_studi,
   });

   if (!krs) {
      return reply.code(404).send({
         success: false,
         message: "KRS mahasiswa untuk tugas akhir ini tidak ditemukan.",
      });
   }

   const skalaNilai = krs?.tahun_kurikulum?.kurikulum_prodi[0].skala_nilai_kurikulum;
   const skalaDefault = skalaNilai?.find(({ is_default }) => is_default === "IYA");

   const hasil = skalaNilai?.find(
      ({ nilai_bawah, nilai_atas }) => Number(nilai_akhir) >= Number(nilai_bawah) && Number(nilai_akhir) <= Number(nilai_atas),
   );

   const status = hasil && skalaDefault ? (hasil.bobot >= skalaDefault.bobot ? "LULUS" : "TIDAK_LULUS") : null;
   const bobot = hasil?.bobot ?? null;
   const grade = hasil?.skala_nilai?.grade ?? null;

   await prisma.$transaction(async (tx) => {
      await upsertNilaiDosenPengujiRepository(tx as PrismaClient, payloadNilaiPenguji);
      await upsertNilaiDosenPembimbingRepository(tx as PrismaClient, payloadNilaiPembimbing);
      await upsertNilaiKomponenRepository(tx as PrismaClient, payloadNilaiKomponen);
      await updateNilaiAkhirTugasAkhirRepository(tx as PrismaClient, body.id_tugas_akhir, nilai_akhir);
      await updateKRSDetailMahasiswaRepository(tx as PrismaClient, krs.id, {
         status: "DISETUJUI" as StatusKrs,
         nilai_angka: nilai_akhir,
         nilai_huruf: String(grade),
         is_lulus: status as LulusMatkul,
         user_modified: username,
         nilai_indeks: Number(bobot),
         nilai_bobot: Number(bobot) * Number(krs.kelas_kuliah?.matakuliah.sks),
         transkrip: (status === "LULUS" ? "IYA" : "TIDAK") as IyaTidak,
         is_nilai_pemutihan: "TIDAK" as IyaTidak,
         dipakai: "TIDAK" as IyaTidak,
      });
   });

   await forgetByPattern("GET:/perkuliahan/data-tugas-akhir/daftar/nilai-akhir*");

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const getKRSNilaiAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as {
      id_jenis_aktivitas_mahasiswa: number;
      id_riwayat_pendidikan: string;
      id_tahun_kurikulum: string;
      id_program_studi: string;
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getKRSNilaiAkhirRepository(prisma, query),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getKRSNilaiAkhirFinalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as {
      id_jenis_aktivitas_mahasiswa: number;
      id_riwayat_pendidikan: string;
      id_tahun_kurikulum: string;
      id_program_studi: string;
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getKRSNilaiAkhirFinalRepository(prisma, query),
   });

   return reply.send({
      success: true,
      data,
   });
};
