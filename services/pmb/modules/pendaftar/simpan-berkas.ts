import type { FastifyRequest } from "fastify";
import { Readable } from "node:stream";
import { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import { deleteGoogleDriveFile, extractGoogleDriveFileId, getDrive, uploadFileToGoogleDrive } from "../../lib/google-drive";
import { pmbStorage } from "../../lib/google-folder";
import { readAndValidateUpload, UploadValidationError } from "../../lib/upload";

/** Isi berkas yang disimpan ke `berkas_pendaftar`. */
export type IsiBerkas = { nama_berkas: string | null; mime_type: string | null; link_view: string; link_download: string | null };

const UKURAN_MAKS = 5 * 1024 * 1024;
const TIPE_DIIZINKAN = new Set(["application/pdf", "image/jpeg", "image/png"]);
const PESAN_TAUTAN = "Isi tautan yang diawali http:// atau https://.";
const PESAN_TIPE = "Berkas harus PDF, JPG, atau PNG.";
const PESAN_PILIH = "Pilih berkas yang akan diunggah.";

/** Pesan galat untuk tautan syarat bertipe `link`; `null` bila sah. */
export const validasiTautan = (link: string): string | null => (/^https?:\/\/\S+$/i.test(link) && link.length <= 500 ? null : PESAN_TAUTAN);

/** Kolom verifikasi berkas yang diunggah admin: langsung valid atas nama admin tersebut. */
export const kolomVerifikasiAdmin = (user: string | null, waktu: Date) => ({
   status_verifikasi: "VALID" as const,
   catatan_verifikasi: null,
   diverifikasi_oleh: user,
   diverifikasi_pada: waktu,
});

/** Kolom verifikasi berkas yang diunggah/diganti pendaftar: harus diverifikasi ulang. */
const KOLOM_MENUNGGU = { status_verifikasi: "MENUNGGU" as const, catatan_verifikasi: null, diverifikasi_oleh: null, diverifikasi_pada: null };

/**
 * Baca isi berkas dari request. Syarat `upload_berkas` memakai multipart (field `file`, PDF/JPG/PNG maks. 5 MB) yang
 * langsung diunggah ke Drive; syarat `link` memakai JSON `{ link }`.
 */
export const bacaIsiBerkas = async (
   request: FastifyRequest,
   tipe: "upload_berkas" | "link",
): Promise<{ data: IsiBerkas } | { errors: Record<string, string> }> => {
   if (tipe === "link") {
      const link = String((request.body as { link?: unknown } | undefined)?.link ?? "").trim();
      const galat = validasiTautan(link);
      return galat ? { errors: { link: galat } } : { data: { nama_berkas: null, mime_type: null, link_view: link, link_download: null } };
   }

   if (!request.isMultipart()) return { errors: { file: PESAN_PILIH } };
   const file = await request.file({ limits: { fileSize: UKURAN_MAKS } });
   if (!file) return { errors: { file: PESAN_PILIH } };

   let upload;
   try {
      upload = await readAndValidateUpload(file);
   } catch (error) {
      if (error instanceof UploadValidationError) return { errors: { file: PESAN_TIPE } };
      if ((error as { code?: string }).code === "FST_REQ_FILE_TOO_LARGE") return { errors: { file: "Ukuran berkas maksimal 5 MB." } };
      throw error;
   }
   if (!TIPE_DIIZINKAN.has(upload.mimeType)) return { errors: { file: PESAN_TIPE } };

   const hasil = await uploadFileToGoogleDrive({
      drive: getDrive(),
      file: Readable.from(upload.buffer),
      filename: upload.filename,
      mimeType: upload.mimeType,
      folderId: pmbStorage.pmb["syarat-seleksi"]["berkas-pendaftar"],
   });
   return { data: { nama_berkas: upload.origFileName, mime_type: upload.mimeType, link_view: hasil.viewLink, link_download: hasil.downloadLink } };
};

export const hapusDrive = async (request: FastifyRequest, lama: { link_view: string; link_download: string | null } | undefined | null) => {
   if (!lama || !extractGoogleDriveFileId(lama.link_view)) return;
   try {
      await deleteGoogleDriveFile(lama.link_view, lama.link_download);
   } catch (error) {
      request.log.error(error, "Gagal menghapus berkas pendaftar lama dari Google Drive.");
   }
};

/**
 * Baca tautan lama lalu tulis tautan baru di bawah kunci baris pendaftar. Dua unggahan bersamaan jadi berurutan,
 * sehingga file yang tertimpa selalu terbaca sebagai "lama" dan dihapus dari Drive. Bila simpan gagal, file baru
 * dihapus agar tidak yatim.
 */
export const simpanTerkunci = async <T>(
   prisma: PrismaClient,
   request: FastifyRequest,
   id_pendaftar: string,
   baru: { link_view: string; link_download: string | null },
   tulis: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> => {
   try {
      return await prisma.$transaction(async (tx) => {
         // Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE).
         await tx.$queryRaw`SELECT id FROM pendaftar WHERE id = ${id_pendaftar}::uuid FOR UPDATE`;
         return tulis(tx);
      });
   } catch (error) {
      await hapusDrive(request, baru);
      throw error;
   }
};

/**
 * Simpan atau ganti berkas satu syarat. Unggahan admin (`oleh` terisi) langsung VALID dan dicatat di riwayat
 * verifikasi; unggahan pendaftar kembali MENUNGGU. Berkas lama di Drive dihapus setelah yang baru tersimpan.
 */
export const simpanBerkasPendaftar = async (
   prisma: PrismaClient,
   request: FastifyRequest,
   target: { id_pendaftar: string; id_syarat_pendaftaran: string; tipe: "upload_berkas" | "link" },
   data: IsiBerkas,
   oleh?: string | null,
) => {
   const { id_pendaftar, id_syarat_pendaftaran } = target;
   const verifikasi = oleh === undefined ? KOLOM_MENUNGGU : kolomVerifikasiAdmin(oleh, new Date());
   const unik = { id_pendaftar_id_syarat_pendaftaran: { id_pendaftar, id_syarat_pendaftaran } };

   const lama = await simpanTerkunci(prisma, request, id_pendaftar, data, async (tx) => {
      const lama = await tx.berkas_pendaftar.findUnique({ where: unik, select: { link_view: true, link_download: true } });
      const berkas = await tx.berkas_pendaftar.upsert({
         where: unik,
         create: { id_pendaftar, id_syarat_pendaftaran, ...data, ...verifikasi },
         update: { ...data, update_at: new Date(), ...verifikasi },
         select: { id: true },
      });
      if (oleh !== undefined) {
         await tx.verifikasi_berkas_pendaftar.create({
            data: {
               id_berkas_pendaftar: berkas.id,
               status: "VALID",
               catatan: "Diunggah panitia",
               nama_berkas: data.nama_berkas,
               link_view: target.tipe === "link" ? data.link_view : null,
               user_modified: oleh,
            },
         });
      }
      return lama;
   });
   if (lama && lama.link_view !== data.link_view) await hapusDrive(request, lama);
};

/** Hapus satu berkas pendaftar beserta file Drive-nya. */
export const hapusBerkasPendaftar = async (
   prisma: PrismaClient,
   request: FastifyRequest,
   berkas: { id: string; link_view: string; link_download: string | null },
) => {
   await prisma.berkas_pendaftar.delete({ where: { id: berkas.id } });
   await hapusDrive(request, berkas);
};
