import { FastifyReply, FastifyRequest } from "fastify";
import { encode } from "html-entities";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { forgetByPatternDebounced } from "../../../helpers/redis/cache";
import { susunTranskrip } from "../../hasil-studi/transkrip/service";
import { alasanTidakBisaMengajukan, teksKosong } from "./aturan";
import { ajukanProposalRepository, getMinimalSksRepository, getProposalRepository } from "./repository";

type ProposalBody = {
   topik: string;
   topik_en?: string | null;
   judul: string;
   judul_en?: string | null;
   abstrak: string;
};

const sendError = (reply: FastifyReply, status: 401 | 404 | 409, message: string) =>
   reply.status(status).send({
      success: false,
      message,
   });

const rapikan = (value: string | null | undefined): string | null => value?.trim().replaceAll(/\s+/g, " ") || null;

const getKonteks = async (prisma: PrismaClient, nim: string) => {
   const riwayatPendidikan = await getProposalRepository(prisma, nim);

   if (!riwayatPendidikan) {
      return null;
   }

   const { id, lulus_do, tugas_akhir, program_studi, proposal_tugas_akhir: proposal } = riwayatPendidikan;
   const id_jenis = program_studi.informasi_akademik_program_studi?.id_jenis_aktivitas_mahasiswa;

   const [minimalSks, transkrip] = await Promise.all([
      id_jenis ? getMinimalSksRepository(prisma, program_studi.id, id_jenis) : null,
      susunTranskrip(prisma, id),
   ]);

   const minimal_sks_lulus = minimalSks === null ? null : Number(minimalSks);
   const { sks_lulus } = transkrip.ringkasan;
   const alasan = alasanTidakBisaMengajukan({
      sudah_keluar: Boolean(lulus_do),
      punya_tugas_akhir: tugas_akhir.length > 0,
      proposal,
      minimal_sks_lulus,
      sks_lulus,
   });

   return { id_riwayat_pendidikan: id, proposal, pengajuan: { boleh: alasan === null, alasan, minimal_sks_lulus, sks_lulus } };
};

// Tanpa cache: status diubah dari service akademik dan menentukan apakah mahasiswa boleh mengajukan.
export const getDaftarProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return sendError(reply, 401, "Sesi login tidak valid");
   }

   const konteks = await getKonteks(prisma, nim);

   if (!konteks) {
      return sendError(reply, 404, "Data tidak ditemukan");
   }

   return reply.send({
      success: true,
      data: { proposal: konteks.proposal, pengajuan: konteks.pengajuan },
   });
};

export const ajukanProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;
   const body = request.body as ProposalBody;

   if (!nim) {
      return sendError(reply, 401, "Sesi login tidak valid");
   }

   const topik = rapikan(body.topik);
   const judul = rapikan(body.judul);

   if (!topik || !judul || teksKosong(body.abstrak)) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: {
            ...(!topik && { topik: "Topik wajib diisi." }),
            ...(!judul && { judul: "Judul wajib diisi." }),
            ...(teksKosong(body.abstrak) && { abstrak: "Abstrak wajib diisi." }),
         },
      });
   }

   const konteks = await getKonteks(prisma, nim);

   if (!konteks) {
      return sendError(reply, 404, "Data tidak ditemukan");
   }

   if (konteks.pengajuan.alasan) {
      return sendError(reply, 409, konteks.pengajuan.alasan);
   }

   const waktu = DateHelper.now();
   const tersimpan = await ajukanProposalRepository(
      prisma,
      konteks.id_riwayat_pendidikan,
      Boolean(konteks.proposal),
      {
         topik,
         topik_en: rapikan(body.topik_en),
         judul,
         judul_en: rapikan(body.judul_en),
         abstrak: encode(body.abstrak.trim()),
         tanggal_pengajuan: new Date(DateHelper.toISODate(waktu) ?? waktu),
         user_modified: nim,
      },
      waktu,
   );

   if (!tersimpan) {
      return sendError(reply, 409, "Status proposal Anda baru saja berubah. Muat ulang halaman lalu periksa kembali.");
   }

   // Daftar dan detail proposal di aplikasi akademik.
   forgetByPatternDebounced("GET:/perkuliahan/proposal-tugas-akhir/daftar*");

   return reply.send({
      success: true,
      message: "Proposal berhasil diajukan.",
   });
};
