import { PrismaClient } from "../../../../../generated/prisma/client";
import type { ProposalTugasAkhirPayload } from "../../../../types/proposal_tugas_akhir";

/** Null bila NIM tidak terdaftar; satu mahasiswa paling banyak punya satu proposal. */
export const getProposalRepository = async (prisma: PrismaClient, nim: string) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: {
         nim,
      },
      select: {
         id: true,
         lulus_do: {
            select: {
               id: true,
            },
         },
         tugas_akhir: {
            take: 1,
            select: {
               id: true,
            },
         },
         program_studi: {
            select: {
               id: true,
               informasi_akademik_program_studi: {
                  select: {
                     id_jenis_aktivitas_mahasiswa: true,
                  },
               },
            },
         },
         proposal_tugas_akhir: {
            select: {
               id: true,
               judul: true,
               judul_en: true,
               topik: true,
               topik_en: true,
               abstrak: true,
               status: true,
               catatan: true,
               tanggal_pengajuan: true,
               pembimbing_proposal: {
                  orderBy: { pembiming_ke: "asc" },
                  select: {
                     id: true,
                     nip_dosen: true,
                     nama_dosen: true,
                     pembiming_ke: true,
                  },
               },
            },
         },
      },
   });
};

export const getMinimalSksRepository = async (prisma: PrismaClient, id_program_studi: string, id_jenis_aktivitas_mahasiswa: number) => {
   const periode = await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      orderBy: {
         id_periode: "desc",
      },
      select: {
         id_periode: true,
      },
   });

   if (!periode) {
      return null;
   }

   const aturan = await prisma.aturan_proposal.findUnique({
      where: {
         id_periode_id_program_studi_id_jenis_aktivitas_mahasiswa: {
            id_periode: periode.id_periode,
            id_program_studi,
            id_jenis_aktivitas_mahasiswa,
         },
      },
      select: {
         minimal_sks_lulus: true,
      },
   });

   return aturan?.minimal_sks_lulus ?? null;
};

export type IsiProposal = Pick<
   ProposalTugasAkhirPayload,
   "topik" | "topik_en" | "judul" | "judul_en" | "abstrak" | "tanggal_pengajuan" | "user_modified"
>;

/**
 * Menyimpan pengajuan; false bila keadaannya sudah berubah sejak diperiksa (dobel klik atau keputusan operator).
 * Catatan operator dibiarkan agar pemeriksa bisa membandingkan perbaikannya.
 */
export const ajukanProposalRepository = async (
   prisma: PrismaClient,
   id_riwayat_pendidikan: string,
   proposalLama: boolean,
   data: IsiProposal,
   waktu: Date,
): Promise<boolean> => {
   if (proposalLama) {
      const { count } = await prisma.proposal_tugas_akhir.updateMany({
         where: {
            id_riwayat_pendidikan,
            status: { in: ["REVISI", "DITOLAK"] },
         },
         data: { ...data, status: "DIAJUKAN", update_at: waktu },
      });

      return count > 0;
   }

   const { count } = await prisma.proposal_tugas_akhir.createMany({
      data: [{ ...data, id_riwayat_pendidikan, status: "DIAJUKAN", create_at: waktu }],
      skipDuplicates: true,
   });

   return count > 0;
};
