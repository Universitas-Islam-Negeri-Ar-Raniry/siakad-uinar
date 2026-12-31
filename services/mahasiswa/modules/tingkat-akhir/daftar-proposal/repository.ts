import { PrismaClient } from "../../../../../generated/prisma/client";

/** Null bila NIM tidak terdaftar; satu mahasiswa paling banyak punya satu proposal. */
export const getProposalRepository = async (prisma: PrismaClient, nim: string) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: {
         nim,
      },
      select: {
         proposal_tugas_akhir: {
            select: {
               id: true,
               judul: true,
               judul_en: true,
               topik: true,
               topik_en: true,
               abstrak: true,
               status: true,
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
