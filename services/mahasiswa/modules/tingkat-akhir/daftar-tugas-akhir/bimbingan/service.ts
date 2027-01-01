import type { FastifyReply, FastifyRequest } from "fastify";
import { Readable } from "node:stream";
import type { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { forgetByPatternDebounced } from "../../../../helpers/redis/cache";
import { getDrive, uploadFileToGoogleDrive } from "../../../../lib/google-drive";
import { silahStorage } from "../../../../lib/google-folder";
import { UploadValidationError, type ValidatedUpload } from "../../../../lib/upload";
import { bacaBerkas, buangBerkas, kirimBerkas, sendError } from "../berkas";
import { bacaIsian, susunBimbingan } from "./aturan";
import {
   createBimbinganRepository,
   deleteBimbinganRepository,
   getBimbinganRepository,
   updateBimbinganRepository,
   type BimbinganTugasAkhir,
} from "./repository";

type ParamsBimbingan = { id_tugas_akhir: string; id_konsultasi_bimbingan_ta: string };

const PESAN_SESI = "Sesi login tidak valid";
const PESAN_TIDAK_ADA = "Catatan bimbingan tidak ditemukan.";
const PESAN_TIDAK_AKTIF = "Tugas akhir Anda tidak aktif, jadi catatan bimbingan tidak bisa diubah.";
const PESAN_DISETUJUI = "Catatan ini sudah disetujui dan tidak bisa diubah.";
const PESAN_BERUBAH = "Status catatan ini baru saja berubah. Muat ulang halaman lalu periksa kembali.";

const tolakIsian = (reply: FastifyReply, errors: Record<string, string>) =>
   reply.status(400).send({
      success: false,
      message: "Validasi gagal",
      errors,
   });

/** Daftar dan detail bimbingan di aplikasi akademik. */
const segarkanAkademik = () => forgetByPatternDebounced("GET:/perkuliahan/data-tugas-akhir/daftar*");

/** Isian dan lampiran dikirim bersama agar lampiran yang gagal tidak meninggalkan catatan tanpa berkas. */
const bacaPermintaan = async (request: FastifyRequest, { dosen_pembimbing_ta }: BimbinganTugasAkhir) => {
   const isian: Record<string, string> = {};
   let berkas: ValidatedUpload | undefined;

   try {
      for await (const bagian of request.parts({ limits: { files: 1 } })) {
         if (bagian.type === "file") berkas = await bacaBerkas(bagian);
         else isian[bagian.fieldname] = String(bagian.value);
      }
   } catch (error) {
      if (error instanceof UploadValidationError) return { errors: { lampiran: error.message } };

      throw error;
   }

   const hasil = bacaIsian(
      isian,
      dosen_pembimbing_ta.map((item) => item.id),
      DateHelper.toISODate(new Date()) ?? "",
   );

   return hasil.errors ? { errors: hasil.errors } : { isian: hasil.data, berkas };
};

/** Mengunggah lampiran bila ada, lalu menyimpan. Berkas yang baru diunggah dibuang bila penyimpanan gagal. */
const simpanDenganBerkas = async <T extends { tersimpan: boolean }>(
   request: FastifyRequest,
   berkas: ValidatedUpload | undefined,
   simpan: (terunggah?: { file_name: string; view_link: string; download_link: string }) => Promise<T>,
): Promise<T> => {
   if (!berkas) return await simpan();

   const { name, viewLink, downloadLink } = await uploadFileToGoogleDrive({
      drive: getDrive(),
      file: Readable.from(berkas.buffer),
      filename: berkas.filename,
      mimeType: berkas.mimeType,
      folderId: silahStorage.perkuliahan.dataTugasAkhir.daftar.bimbingan,
   });

   let tersimpan = false;

   try {
      const hasil = await simpan({ file_name: name, view_link: viewLink, download_link: downloadLink });
      tersimpan = hasil.tersimpan;

      return hasil;
   } finally {
      if (!tersimpan) await buangBerkas(request, viewLink, downloadLink);
   }
};

/** Pesan penolakan untuk catatan yang tidak bisa diubah; null bila boleh. */
const alasanTerkunci = (tugasAkhir: BimbinganTugasAkhir, id: string): [404 | 409, string] | null => {
   const catatan = tugasAkhir.konsultasi_bimbingan_ta.find((item) => item.id === id);

   if (!catatan) return [404, PESAN_TIDAK_ADA];
   if (tugasAkhir.status !== "AKTIF") return [409, PESAN_TIDAK_AKTIF];

   return catatan.disetujui === "IYA" ? [409, PESAN_DISETUJUI] : null;
};

// Tanpa cache: hasil pemeriksaan diubah dari aplikasi Akademik.
export const getAllBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;
   const { id_tugas_akhir } = request.params as Pick<ParamsBimbingan, "id_tugas_akhir">;

   if (!nim) return sendError(reply, 401, PESAN_SESI);

   const tugasAkhir = await getBimbinganRepository(prisma, nim, id_tugas_akhir);

   if (!tugasAkhir) return sendError(reply, 404, "Tugas akhir tidak ditemukan.");

   return reply.send({
      success: true,
      data: susunBimbingan(tugasAkhir),
   });
};

export const createBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;
   const { id_tugas_akhir } = request.params as Pick<ParamsBimbingan, "id_tugas_akhir">;

   if (!nim) return sendError(reply, 401, PESAN_SESI);

   const tugasAkhir = await getBimbinganRepository(prisma, nim, id_tugas_akhir);

   if (!tugasAkhir) return sendError(reply, 404, "Tugas akhir tidak ditemukan.");
   if (tugasAkhir.status !== "AKTIF") return sendError(reply, 409, PESAN_TIDAK_AKTIF);

   const { errors, isian, berkas } = await bacaPermintaan(request, tugasAkhir);

   if (errors) return tolakIsian(reply, errors);

   await simpanDenganBerkas(request, berkas, async (terunggah) => {
      await createBimbinganRepository(prisma, id_tugas_akhir, nim, isian, terunggah);

      return { tersimpan: true };
   });

   segarkanAkademik();

   return reply.send({
      success: true,
      message: "Catatan bimbingan tersimpan dan menunggu diperiksa.",
   });
};

export const updateBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;
   const { id_tugas_akhir, id_konsultasi_bimbingan_ta: id } = request.params as ParamsBimbingan;

   if (!nim) return sendError(reply, 401, PESAN_SESI);

   const tugasAkhir = await getBimbinganRepository(prisma, nim, id_tugas_akhir);

   if (!tugasAkhir) return sendError(reply, 404, PESAN_TIDAK_ADA);

   const terkunci = alasanTerkunci(tugasAkhir, id);

   if (terkunci) return sendError(reply, ...terkunci);

   const { errors, isian, berkas } = await bacaPermintaan(request, tugasAkhir);

   if (errors) return tolakIsian(reply, errors);

   const { tersimpan, lama } = await simpanDenganBerkas(
      request,
      berkas,
      async (terunggah) => await updateBimbinganRepository(prisma, { id, id_tugas_akhir, nim }, isian, terunggah),
   );

   if (!tersimpan) return sendError(reply, 409, PESAN_BERUBAH);

   // Berkas lama dibuang setelah yang baru tersimpan agar mahasiswa tidak kehilangan lampiran bila penyimpanan gagal.
   if (lama) await buangBerkas(request, lama.view_link, lama.download_link);

   segarkanAkademik();

   return reply.send({
      success: true,
      message: "Catatan bimbingan tersimpan dan menunggu diperiksa.",
   });
};

export const deleteBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;
   const { id_tugas_akhir, id_konsultasi_bimbingan_ta: id } = request.params as ParamsBimbingan;

   if (!nim) return sendError(reply, 401, PESAN_SESI);

   const tugasAkhir = await getBimbinganRepository(prisma, nim, id_tugas_akhir);

   if (!tugasAkhir) return sendError(reply, 404, PESAN_TIDAK_ADA);

   const terkunci = alasanTerkunci(tugasAkhir, id);

   if (terkunci) return sendError(reply, ...terkunci);

   const { tersimpan, lama } = await deleteBimbinganRepository(prisma, { id, id_tugas_akhir, nim });

   if (!tersimpan) return sendError(reply, 409, PESAN_BERUBAH);
   if (lama) await buangBerkas(request, lama.view_link, lama.download_link);

   segarkanAkademik();

   return reply.send({
      success: true,
      message: "Catatan bimbingan dihapus.",
   });
};

export const bukaLampiranBimbinganService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;
   const { id_tugas_akhir, id_konsultasi_bimbingan_ta: id } = request.params as ParamsBimbingan;

   if (!nim) return sendError(reply, 401, PESAN_SESI);

   const tugasAkhir = await getBimbinganRepository(prisma, nim, id_tugas_akhir);

   return await kirimBerkas(reply, tugasAkhir?.konsultasi_bimbingan_ta.find((item) => item.id === id)?.lampiran_konsultasi_ta);
};
