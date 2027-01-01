import type { FastifyReply, FastifyRequest } from "fastify";
import { Readable } from "node:stream";
import type { PrismaClient } from "../../../../../../generated/prisma/client";
import { forgetByPatternDebounced } from "../../../../helpers/redis/cache";
import { getDrive, uploadFileToGoogleDrive } from "../../../../lib/google-drive";
import { silahStorage } from "../../../../lib/google-folder";
import { UploadValidationError } from "../../../../lib/upload";
import { bacaBerkas, buangBerkas, kirimBerkas, sendError } from "../berkas";
import { cariSyarat, susunSyaratUjian } from "./aturan";
import { getSyaratUjianRepository, simpanUnggahanRepository } from "./repository";

type ParamsSyarat = { id_tugas_akhir: string; id_syarat_tugas_akhir: string };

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

export const bukaBerkasSyaratService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;
   const { id_tugas_akhir, id_syarat_tugas_akhir } = request.params as ParamsSyarat;

   if (!nim) return sendError(reply, 401, "Sesi login tidak valid");

   const tugasAkhir = await getSyaratUjianRepository(prisma, nim, id_tugas_akhir);

   return await kirimBerkas(
      reply,
      tugasAkhir?.lampiran_syarat_ujian_ta.find((item) => item.id_syarat_tugas_akhir === id_syarat_tugas_akhir),
   );
};
