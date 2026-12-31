import type { PrismaClient } from "../../../../generated/prisma/client";

export const getIdentitasRepository = async (prisma: PrismaClient, nim: string) =>
   await prisma.riwayat_pendidikan.findUnique({
      where: { nim },
      select: {
         id: true,
         nim: true,
         mahasiswa: { select: { nama_mahasiswa: true } },
         program_studi: {
            select: {
               nama: true,
               tingkat_pend: { select: { jenjang: true } },
               fakultas: { select: { nama: true } },
               pejabat_program_studi: { select: { ketua: true, nama_ketua: true } },
            },
         },
      },
   });

/** Pembimbing pada periode itu, atau yang terakhir ditetapkan sebelumnya. */
export const getPembimbingRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string, id_periode: number) => {
   const data = await prisma.pembimbing_akademik.findFirst({
      where: { id_riwayat_pendidikan, periode_bimbingan: { id_periode: { lte: id_periode } } },
      orderBy: { periode_bimbingan: { id_periode: "desc" } },
      select: { periode_bimbingan: { select: { dosen_pembimbing: { select: { nama: true, nip: true } } } } },
   });

   return data?.periode_bimbingan.dosen_pembimbing ?? null;
};
