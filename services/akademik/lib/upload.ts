import { randomUUID } from "node:crypto";
import type { MultipartFile } from "@fastify/multipart";
import { fileTypeFromBuffer } from "file-type";

const ALLOWED_MIME_TYPES = new Set<string>([
   "application/pdf",
   "application/msword",
   "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
   "application/vnd.ms-excel",
   "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
   "image/jpeg",
   "image/png",
]);

const ALLOWED_TYPES_MESSAGE = "Tipe berkas tidak diizinkan. Hanya dokumen PDF, Word, Excel, JPG, dan PNG yang diperbolehkan.";

export class UploadValidationError extends Error {
   constructor(message: string) {
      super(message);
      this.name = "UploadValidationError";
   }
}

export interface ValidatedUpload {
   buffer: Buffer;
   filename: string;
   mimeType: string;
   origFileName: string;
}

export const readAndValidateUpload = async (data: MultipartFile): Promise<ValidatedUpload> => {
   const buffer = await data.toBuffer();

   const detected = await fileTypeFromBuffer(buffer);

   if (!detected || !ALLOWED_MIME_TYPES.has(detected.mime)) {
      throw new UploadValidationError(ALLOWED_TYPES_MESSAGE);
   }

   return {
      buffer,
      filename: `${randomUUID()}.${detected.ext}`,
      mimeType: detected.mime,
      origFileName: data.filename,
   };
};
