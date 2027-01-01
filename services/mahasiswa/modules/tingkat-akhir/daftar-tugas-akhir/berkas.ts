import type { MultipartFile } from "@fastify/multipart";
import type { FastifyReply, FastifyRequest } from "fastify";
import { bacaGoogleDriveFile, deleteGoogleDriveFile, extractGoogleDriveFileId } from "../../../lib/google-drive";
import { readAndValidateUpload, UploadValidationError } from "../../../lib/upload";

type Lampiran = { file_name: string | null; view_link: string | null; download_link: string | null };

const TIPE_BERKAS: Record<string, string> = {
   pdf: "application/pdf",
   jpg: "image/jpeg",
   png: "image/png",
   docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
   xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

export const sendError = (reply: FastifyReply, status: 400 | 401 | 404 | 409, message: string) =>
   reply.status(status).send({
      success: false,
      message,
   });

/** Melempar UploadValidationError dengan pesan untuk mahasiswa bila berkas tidak bisa diterima. */
export const bacaBerkas = async (data: MultipartFile) => {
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
export const buangBerkas = async (request: FastifyRequest, viewLink?: string | null, downloadLink?: string | null) => {
   try {
      await deleteGoogleDriveFile(viewLink, downloadLink);
   } catch (err) {
      request.log.error({ err }, "Gagal menghapus berkas tugas akhir di Google Drive");
   }
};

/** Folder Drive tidak dibagikan ke mahasiswa, jadi berkas dialirkan lewat server. Kepemilikan WAJIB diperiksa pemanggil. */
export const kirimBerkas = async (reply: FastifyReply, lampiran?: Lampiran | null) => {
   const fileId = extractGoogleDriveFileId(lampiran?.view_link) ?? extractGoogleDriveFileId(lampiran?.download_link);
   const isi = fileId ? await bacaGoogleDriveFile(fileId) : null;

   if (!isi) return sendError(reply, 404, "Berkas tidak ditemukan.");

   const ekstensi = lampiran?.file_name?.split(".").pop()?.toLowerCase() ?? "";

   return reply
      .header("Cache-Control", "private, no-store")
      .header("X-Content-Type-Options", "nosniff")
      .type(TIPE_BERKAS[ekstensi] ?? "application/octet-stream")
      .send(isi);
};
