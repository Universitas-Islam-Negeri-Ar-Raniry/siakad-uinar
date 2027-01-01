import type { MultipartFile } from "@fastify/multipart";
import type { FastifyReply, FastifyRequest } from "fastify";
import { Readable } from "node:stream";
import type { PrismaClient } from "../../../../../../generated/prisma/client";
import { forgetByPatternDebounced } from "../../../../helpers/redis/cache";
import {
   bacaGoogleDriveFile,
   deleteGoogleDriveFile,
   extractGoogleDriveFileId,
   getDrive,
   uploadFileToGoogleDrive,
} from "../../../../lib/google-drive";
import { silahStorage } from "../../../../lib/google-folder";
import { readAndValidateUpload, UploadValidationError } from "../../../../lib/upload";
import { cariSyarat, susunSyaratUjian } from "./aturan";
import { getSyaratUjianRepository, simpanUnggahanRepository } from "./repository";

type ParamsSyarat = { id_tugas_akhir: string; id_syarat_tugas_akhir: string };

const TIPE_BERKAS: Record<string, string> = {
   pdf: "application/pdf",
   jpg: "image/jpeg",
   png: "image/png",
   docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
   xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

const sendError = (reply: FastifyReply, status: 400 | 401 | 404 | 409, message: string) =>
   reply.status(status).send({
      success: false,
      message,
   });

/** Melempar UploadValidationError dengan pesan untuk mahasiswa bila berkas tidak bisa diterima. */
const bacaBerkas = async (data: MultipartFile) => {
   try {
      return await readAndValidateUpload(data);
   } catch (error) {
      if ((error as { code?: string }).code === "FST_REQ_FILE_TOO_LARGE") {
         throw new UploadValidationError("Ukuran berkas maksimal 10 MB.");
      }

      throw error;
   }
};

/** Berkas yatim di Drive cukup dicatat; data yang tersimpan sudah benar. */
const buangBerkas = async (request: FastifyRequest, viewLink?: string | null, downloadLink?: string | null) => {
   try {
      await deleteGoogleDriveFile(viewLink, downloadLink);
   } catch (err) {
      request.log.error({ err }, "Gagal menghapus berkas syarat ujian di Google Drive");
   }
};

// Tanpa cache: hasil pemeriksaan dan tahap diubah dari aplikasi Akademik.
export const getSyaratUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;
   const { id_tugas_akhir } = request.params as Pick<ParamsSyarat, "id_tugas_akhir">;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const tugasAkhir = await getSyaratUjianRepository(prisma, nim, id_tugas_akhir);

   if (!tugasAkhir) return sendError(reply, 404, "Tugas akhir tidak ditemukan.");

   return reply.send({
      success: true,
      data: susunSyaratUjian(tugasAkhir),
   });
};

export const unggahSyaratService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;
   const { id_tugas_akhir, id_syarat_tugas_akhir } = request.params as ParamsSyarat;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const tugasAkhir = await getSyaratUjianRepository(prisma, nim, id_tugas_akhir);
   const susunan = tugasAkhir && susunSyaratUjian(tugasAkhir);
   const syarat = susunan && cariSyarat(susunan, id_syarat_tugas_akhir);

   if (!syarat) return sendError(reply, 404, "Syarat ujian tidak ditemukan.");
   if (!susunan.aktif) return sendError(reply, 409, "Tugas akhir Anda tidak aktif, jadi berkas tidak bisa diunggah.");
   if (syarat.alasan_terkunci) return sendError(reply, 409, syarat.alasan_terkunci);
   if (!syarat.boleh_unggah) return sendError(reply, 409, "Berkas ini sudah dinyatakan valid dan tidak bisa diganti.");

   const data = await request.file();

   if (!data) return sendError(reply, 400, "Tidak ada berkas yang diunggah.");

   let berkas: Awaited<ReturnType<typeof bacaBerkas>>;

   try {
      berkas = await bacaBerkas(data);
   } catch (error) {
      if (error instanceof UploadValidationError) return sendError(reply, 400, error.message);

      throw error;
   }

   const lama = tugasAkhir.lampiran_syarat_ujian_ta.find((item) => item.id_syarat_tugas_akhir === id_syarat_tugas_akhir);
   const terunggah = await uploadFileToGoogleDrive({
      drive: getDrive(),
      file: Readable.from(berkas.buffer),
      filename: berkas.filename,
      mimeType: berkas.mimeType,
      folderId: silahStorage.perkuliahan.dataTugasAkhir.daftar.syaratUjian,
   });

   let tersimpan: boolean;

   try {
      tersimpan = await simpanUnggahanRepository(prisma, { id_tugas_akhir, id_syarat_tugas_akhir }, lama, {
         file_name: terunggah.name,
         view_link: terunggah.viewLink,
         download_link: terunggah.downloadLink,
         user_modified: nim,
      });
   } catch (error) {
      await buangBerkas(request, terunggah.viewLink, terunggah.downloadLink);
      throw error;
   }

   if (!tersimpan) {
      await buangBerkas(request, terunggah.viewLink, terunggah.downloadLink);
      return sendError(reply, 409, "Status berkas ini baru saja berubah. Muat ulang halaman lalu periksa kembali.");
   }

   // Berkas lama dibuang setelah yang baru tersimpan agar mahasiswa tidak kehilangan lampiran bila penyimpanan gagal.
   if (lama) await buangBerkas(request, lama.view_link, lama.download_link);

   // Daftar dan detail tugas akhir di aplikasi akademik.
   forgetByPatternDebounced("GET:/perkuliahan/data-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Berkas berhasil diunggah dan menunggu diperiksa.",
   });
};

/** Folder Drive tidak dibagikan ke mahasiswa, jadi berkas dialirkan lewat server setelah kepemilikannya diperiksa. */
export const bukaBerkasSyaratService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;
   const { id_tugas_akhir, id_syarat_tugas_akhir } = request.params as ParamsSyarat;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const tugasAkhir = await getSyaratUjianRepository(prisma, nim, id_tugas_akhir);
   const lampiran = tugasAkhir?.lampiran_syarat_ujian_ta.find((item) => item.id_syarat_tugas_akhir === id_syarat_tugas_akhir);
   const fileId = extractGoogleDriveFileId(lampiran?.view_link) ?? extractGoogleDriveFileId(lampiran?.download_link);

   if (!fileId) return sendError(reply, 404, "Berkas tidak ditemukan.");

   const isi = await bacaGoogleDriveFile(fileId);

   if (!isi) return sendError(reply, 404, "Berkas tidak ditemukan.");

   const ekstensi = lampiran?.file_name?.split(".").pop()?.toLowerCase() ?? "";

   return reply
      .header("Cache-Control", "private, no-store")
      .header("X-Content-Type-Options", "nosniff")
      .type(TIPE_BERKAS[ekstensi] ?? "application/octet-stream")
      .send(isi);
};
