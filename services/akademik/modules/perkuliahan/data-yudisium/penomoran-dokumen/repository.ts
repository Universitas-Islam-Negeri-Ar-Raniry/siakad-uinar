import { PrismaClient } from "../../../../../../generated/prisma/client";
import { GetAllFilter } from "./schema";

export const getAllRepository = async (prisma: PrismaClient, filter: GetAllFilter) => {
   const queries = {
      data: prisma.peserta_yudisium.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            riwayat_pendidikan: {
               select: {
                  nim: true,
                  mahasiswa: {
                     select: {
                        nama_mahasiswa: true,
                     },
                  },
               },
            },
            nomor_sk_yudisium: true,
            tanggal_sk_yudisium: true,
            nomor_ijazah_pt: true,
            tanggal_ijazah: true,
            nomor_transkrip: true,
            tanggal_transkrip: true,
            nomor_ijazah_nasional: true,
            tanggal_pengambilan_ijazah: true,
            nomor_skpi: true,
            tanggal_skpi: true,
         },
      }),
      total: prisma.peserta_yudisium.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};
