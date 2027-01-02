import type { PrismaClient } from "../../../../../generated/prisma/client";
import { diajarOleh } from "../../../helpers/pengajar";
import { selectPertemuan } from "../../../helpers/pertemuan";

export const getJadwalSemesterRepository = async (
   prisma: PrismaClient,
   filter: {
      nip: string;
      id_periode: number;
   },
) => {
   return await prisma.kelas_kuliah.findMany({
      where: {
         id_periode: filter.id_periode,
         ...diajarOleh(filter.nip),
      },
      select: {
         id: true,
         nama: true,
         jumlah_pertemuan: true,
         matakuliah: {
            select: {
               kode: true,
               nama: true,
               sks: true,
            },
         },
         kelas_kuliah_dosen_pengajar: {
            orderBy: {
               id: "asc",
            },
            select: {
               nama_dosen_pengajar: true,
               status: true,
            },
         },
         kelas_kuliah_jadwal: {
            orderBy: {
               sesi: "asc",
            },
            select: selectPertemuan,
         },
      },
   });
};
