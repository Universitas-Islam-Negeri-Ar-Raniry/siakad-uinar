import type { FastifyReply, FastifyRequest } from "fastify";
import { Readable } from "node:stream";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { getDrive, uploadFileToGoogleDrive } from "../../../lib/google-drive";
import { pmbStorage } from "../../../lib/google-folder";
import { readAndValidateUpload, UploadValidationError } from "../../../lib/upload";
import { DateHelper } from "../../../helpers/date";
import { getBerkasRepository, getSyaratBerkasRepository, kirimBerkasDrive, type ParamsBerkas } from "../../pendaftar/berkas";
import { alasanTolakPerbaikan, berkasUntukPendaftar, type StatusVerifikasi } from "../../pendaftar/verifikasi-berkas";
import { alasanTolakUnggahFoto } from "../../kartu-peserta/aturan";
import { getFotoRepository, kirimFotoDrive } from "../../pendaftar/foto";
import { bacaIsiBerkas, hapusBerkasPendaftar, hapusDrive, simpanBerkasPendaftar, simpanTerkunci } from "../../pendaftar/simpan-berkas";
import type { AksesPendaftar } from "./repository";
import { alasanBelumBayar, butuhLunas } from "../../tagihan/aturan";
import { alasanTerkunci, gagal, hariIni, lupakanCacheAdmin, muatAkses, ubah } from "./service";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;

/**
 * Alasan pendaftar tidak boleh mengunggah berkas satu syarat; `null` bila boleh.
 * Sebelum terkunci berlaku aturan biasa. Setelah finalisasi hanya mode perbaikan:
 * berkas tidak valid atau berkas wajib yang belum ada, sampai batas perbaikan periode.
 */
const alasanTolakUnggah = (akses: AksesPendaftar, syarat: { wajib: "IYA" | "TIDAK"; status: StatusVerifikasi | null }) => {
   const terkunci = alasanTerkunci(akses);
   if (!terkunci) return null;
   if (akses.aktif !== "IYA" || akses.finalisasi_data !== "IYA") return terkunci;
   return alasanTolakPerbaikan({
      ...syarat,
      batas: DateHelper.toISODate(akses.periode_pendaftaran.tanggal_akhir_perbaikan_berkas),
      hari: hariIni(),
   });
};

/** Seperti `ubah`, tetapi juga mengizinkan unggah dalam mode perbaikan setelah finalisasi. */
const ubahAtauPerbaiki =
   (handler: Handler): Handler =>
   async (prisma, request, reply) => {
      const akses = await muatAkses(prisma, request, reply);
      if (!akses) return reply;

      const belumBayar = butuhLunas("berkas") ? alasanBelumBayar(akses) : null;
      if (belumBayar) return gagal(reply, 409, belumBayar);

      if (alasanTerkunci(akses)) {
         const syarat = await getSyaratBerkasRepository(prisma, request.params as ParamsBerkas);
         if (!syarat) return gagal(reply, 404, "Syarat berkas tidak ditemukan.");
         const alasan = alasanTolakUnggah(akses, { wajib: syarat.wajib, status: syarat.berkas_pendaftar[0]?.status_verifikasi ?? null });
         if (alasan) return gagal(reply, 409, alasan);
      }

      await handler(prisma, request, reply);
      if (reply.statusCode < 400) await lupakanCacheAdmin();
      return reply;
   };

export const getBerkasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;
   const berkas = await getBerkasRepository(prisma, akses.id);
   return reply.send({
      success: true,
      data: berkas.map((item) => ({
         ...item,
         berkas: berkasUntukPendaftar(item.berkas),
         boleh_perbaiki:
            alasanTerkunci(akses) !== null && alasanTolakUnggah(akses, { wajib: item.wajib, status: item.berkas?.status_verifikasi ?? null }) === null,
      })),
   });
};

/**
 * Kirim berkas satu syarat. Syarat `upload_berkas` memakai multipart (field `file`, PDF/JPG/PNG maks. 5 MB);
 * syarat `link` memakai JSON `{ link }`. Berkas lama di Drive dihapus setelah yang baru tersimpan.
 */
export const simpanBerkasService = ubahAtauPerbaiki(async (prisma, request, reply) => {
   const params = request.params as ParamsBerkas;
   const syarat = await getSyaratBerkasRepository(prisma, params);
   if (!syarat) return gagal(reply, 404, "Syarat berkas tidak ditemukan.");

   const tipe = syarat.syarat_seleksi.tipe_syarat;
   const isi = await bacaIsiBerkas(request, tipe);
   if ("errors" in isi) return gagal(reply, 400, "Validasi gagal", isi.errors);

   await simpanBerkasPendaftar(prisma, request, { id_pendaftar: params.id_pendaftar, id_syarat_pendaftaran: syarat.id, tipe }, isi.data);
   return reply.send({ success: true, message: "Berkas berhasil disimpan." });
});

export const hapusBerkasService = ubah(async (prisma, request, reply) => {
   const params = request.params as ParamsBerkas;
   const syarat = await getSyaratBerkasRepository(prisma, params);
   const lama = syarat?.berkas_pendaftar[0];
   if (!lama) return gagal(reply, 404, "Berkas tidak ditemukan.");

   await hapusBerkasPendaftar(prisma, request, lama);

   return reply.send({ success: true, message: "Berkas berhasil dihapus." });
}, undefined, "berkas");

/** Unduh berkas unggahan pendaftar dari Drive melalui server; boleh juga setelah finalisasi. */
export const unduhBerkasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;
   return await kirimBerkasDrive(reply, await getSyaratBerkasRepository(prisma, request.params as ParamsBerkas));
};

/** Pas foto portal: gambar dialirkan dari Drive dan tautan Drive tidak dikirim ke klien. */
export const getFotoPortalService: Handler = async (prisma, request, reply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;
   return await kirimFotoDrive(reply, await getFotoRepository(prisma, akses.id));
};

/** Unggah/ganti pas foto portal. Foto lama dihapus setelah data dan tautan baru tersimpan. */
export const simpanFotoPortalService: Handler = async (prisma, request, reply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;

   const alasan = alasanTolakUnggahFoto({
      // Pendaftar nonaktif diperlakukan belum final agar alasan dari `alasanTerkunci` (dinonaktifkan) yang dipakai.
      final: akses.finalisasi_data === "IYA" && akses.aktif === "IYA",
      terkunci: alasanTerkunci(akses),
      status: akses.status_verifikasi_foto,
      batas: DateHelper.toISODate(akses.periode_pendaftaran.tanggal_akhir_perbaikan_berkas),
      hari: hariIni(),
   });
   if (alasan) return gagal(reply, 409, alasan);
   if (!request.isMultipart()) return gagal(reply, 400, "Validasi gagal", { file: "Pilih pas foto yang akan diunggah." });

   const file = await request.file({ limits: { fileSize: 2 * 1024 * 1024 } });
   if (!file) return gagal(reply, 400, "Validasi gagal", { file: "Pilih pas foto yang akan diunggah." });

   let upload;
   try {
      upload = await readAndValidateUpload(file);
   } catch (error) {
      if (error instanceof UploadValidationError) return gagal(reply, 400, "Validasi gagal", { file: "Pas foto harus JPG atau PNG." });
      if ((error as { code?: string }).code === "FST_REQ_FILE_TOO_LARGE") {
         return gagal(reply, 400, "Validasi gagal", { file: "Ukuran pas foto maksimal 2 MB." });
      }
      throw error;
   }
   if (upload.mimeType !== "image/jpeg" && upload.mimeType !== "image/png") {
      return gagal(reply, 400, "Validasi gagal", { file: "Pas foto harus JPG atau PNG." });
   }

   const hasil = await uploadFileToGoogleDrive({
      drive: getDrive(),
      file: Readable.from(upload.buffer),
      filename: upload.filename,
      mimeType: upload.mimeType,
      folderId: pmbStorage.pmb["foto-pendaftar"],
   });
   const lama = await simpanTerkunci(prisma, request, akses.id, { link_view: hasil.viewLink, link_download: hasil.downloadLink }, async (tx) => {
      const lama = await tx.pendaftar.findUnique({ where: { id: akses.id }, select: { foto_link_view: true, foto_link_download: true } });
      await tx.pendaftar.update({
         where: { id: akses.id },
         data: {
            foto_link_view: hasil.viewLink,
            foto_link_download: hasil.downloadLink,
            foto_mime_type: upload.mimeType,
            foto_diperbarui: new Date(),
            status_verifikasi_foto: "MENUNGGU",
            catatan_verifikasi_foto: null,
            foto_diverifikasi_oleh: null,
            foto_diverifikasi_pada: null,
         },
         select: { id: true },
      });
      return lama;
   });
   if (lama?.foto_link_view && lama.foto_link_view !== hasil.viewLink) {
      await hapusDrive(request, { link_view: lama.foto_link_view, link_download: lama.foto_link_download });
   }

   await lupakanCacheAdmin();
   return reply.send({ success: true, message: "Pas foto berhasil disimpan." });
};
