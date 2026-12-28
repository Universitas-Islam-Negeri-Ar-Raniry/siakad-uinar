import utc from "dayjs/plugin/utc";
import dayjs from "dayjs";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { KelasKuliahJadwalPayload } from "../../../../../types/kelas_kuliah_jadwal";
dayjs.locale("id");
dayjs.extend(utc);

interface OptionsRosterPerkuliahan {
   ruang_kuliah: { id: string; kode: string }[];
   slot_waktu: { id: string; waktu: string }[];
   totalData: number;
}

export const getOptionsRosterPerkuliahanRepository = async (prisma: PrismaClient): Promise<OptionsRosterPerkuliahan> => {
   const queries = {
      ruang_kuliah: prisma.ruang_kuliah.findMany({
         orderBy: { id: "asc" },
         select: {
            id: true,
            kode: true,
         },
      }),
      slot_waktu: prisma.slot_waktu.findMany({
         orderBy: {
            waktu: "asc",
         },
         select: {
            id: true,
            waktu: true,
         },
      }),
      totalData: prisma.kelas_kuliah.count({
         where: {
            tanggal_mulai: {
               not: null,
            },
         },
      }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;

         if (key === "slot_waktu" && Array.isArray(result) && result.length > 0 && "waktu" in result[0]) {
            return [
               key,
               result.map((item) => ({
                  ...item,
                  waktu: dayjs.utc((item as { waktu: Date }).waktu).format("HH:mm"),
               })),
            ] as const;
         }

         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getKelasKuliahRepository = async (prisma: PrismaClient, lastID?: string) => {
   const result = await prisma.kelas_kuliah.findFirst({
      orderBy: { id: "asc" },
      where: {
         ...(lastID && {
            id: {
               gt: lastID,
            },
         }),
         tanggal_mulai: {
            not: null,
         },
      },
      select: {
         id: true,
         nama: true,
         id_periode: true,
         tanggal_mulai: true,
         id_sevima: true,
         tahun_kurikulum: {
            select: {
               tahun: true,
            },
         },
         program_studi: {
            select: {
               kode: true,
            },
         },
         matakuliah: {
            select: {
               kode: true,
            },
         },
         kelas_kuliah_dosen_pengajar: {
            select: {
               id: true,
            },
         },
      },
   });

   return result
      ? {
           ...result,
           kelas_kuliah_dosen_pengajar: result.kelas_kuliah_dosen_pengajar[0] ?? null,
        }
      : null;
};

export const submitRosterPerkuliahanRepository = async (prisma: PrismaClient, payload: KelasKuliahJadwalPayload[]) => {
   return await prisma.kelas_kuliah_jadwal.createMany({
      data: payload,
      skipDuplicates: true,
   });
};
