import { drive_v3, google } from "googleapis";
import { Readable } from "node:stream";

/**
 * Klien Google Drive dibuat saat pertama dipakai (bukan saat import), agar service mahasiswa tetap bisa
 * start walaupun GOOGLE_DRIVE_KEY_FILE belum dikonfigurasi; hanya fitur upload yang gagal.
 */
let driveClient: drive_v3.Drive | null = null;

export const getDrive = (): drive_v3.Drive => {
   if (driveClient) return driveClient;

   const keyFile = process.env.GOOGLE_DRIVE_KEY_FILE;

   if (!keyFile) {
      throw new Error("GOOGLE_DRIVE_KEY_FILE belum dikonfigurasi.");
   }

   const auth = new google.auth.GoogleAuth({
      keyFile,
      scopes: ["https://www.googleapis.com/auth/drive"],
   });

   driveClient = google.drive({
      version: "v3",
      auth,
   });

   return driveClient;
};

export interface UploadFileToGoogleDriveParams {
   drive: drive_v3.Drive;
   file: Readable;
   filename: string;
   mimeType: string;
   folderId: string;
}

export interface UploadedGoogleDriveFile {
   id: string;
   name: string;
   viewLink: string;
   downloadLink: string;
}

export const extractGoogleDriveFileId = (link?: string | null): string | null => {
   if (!link) {
      return null;
   }

   return link.match(/\/file\/d\/([A-Za-z0-9_-]{10,})/)?.[1] ?? link.match(/[?&]id=([A-Za-z0-9_-]{10,})/)?.[1] ?? null;
};

export const uploadFileToGoogleDrive = async ({
   drive,
   file,
   filename,
   mimeType,
   folderId,
}: UploadFileToGoogleDriveParams): Promise<UploadedGoogleDriveFile> => {
   const response = await drive.files.create({
      requestBody: {
         name: filename,
         parents: [folderId],
      },
      media: {
         mimeType,
         body: file,
      },
      fields: "id, name, webViewLink, webContentLink",
      supportsAllDrives: true,
   });

   if (!response.data.id) {
      throw new Error("Google Drive tidak mengembalikan ID berkas.");
   }

   return {
      id: response.data.id,
      name: response.data.name ?? filename,
      viewLink: response.data.webViewLink ?? "",
      downloadLink: response.data.webContentLink ?? "",
   };
};

const isDriveNotFoundError = (error: unknown): boolean =>
   typeof error === "object" &&
   error !== null &&
   "response" in error &&
   (error as { response?: { status?: unknown } }).response?.status === 404;

/** Isi berkas sebagai stream; null bila berkasnya sudah tidak ada di Drive. */
export const bacaGoogleDriveFile = async (fileId: string): Promise<Readable | null> => {
   try {
      const { data } = await getDrive().files.get({ fileId, alt: "media", supportsAllDrives: true }, { responseType: "stream" });

      return data;
   } catch (error) {
      if (isDriveNotFoundError(error)) return null;

      throw error;
   }
};

export const deleteGoogleDriveFile = async (viewLink?: string | null, downloadLink?: string | null): Promise<void> => {
   const fileId = extractGoogleDriveFileId(viewLink) ?? extractGoogleDriveFileId(downloadLink);

   if (!fileId) {
      return;
   }

   try {
      await getDrive().files.delete({
         fileId,
         supportsAllDrives: true,
      });
   } catch (error) {
      if (!isDriveNotFoundError(error)) {
         throw error;
      }
   }
};
