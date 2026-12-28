import { PrismaClient } from "../../../../../../generated/prisma/client";
import { MatakuliahKurikulumPayload } from "../../../../../types/matakuliah_kurikulum";

export const getTotalKurikulumProdiRepository = async (prisma: PrismaClient) => {
   return await prisma.kurikulum_prodi.count();
};

export const getKurikulumProdiCountThroughIDRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kurikulum_prodi.count({
      where: {
         id: {
            lte: id,
         },
      },
   });
};

/** Raw SQL: skema `migrasi_uuid` tidak ada di schema.prisma, sehingga tidak punya model Prisma. ID lama dikirim sebagai parameter. */
export const getMappedKurikulumProdiIDRepository = async (prisma: PrismaClient, oldID: number) => {
   const rows = await prisma.$queryRaw<{ new_id: string }[]>`
      SELECT new_id::text AS new_id
      FROM migrasi_uuid.peta_id
      WHERE tbl = 'kurikulum_prodi' AND old_id = ${oldID}
   `;

   return rows[0]?.new_id;
};

export const getKurikulumProdiRepository = async (prisma: PrismaClient, lastID?: string) => {
   return await prisma.kurikulum_prodi.findFirst({
      orderBy: {
         id: "asc",
      },
      where: {
         ...(lastID && {
            id: {
               gt: lastID,
            },
         }),
      },
      select: {
         id: true,
         tahun_kurikulum: {
            select: {
               tahun: true,
            },
         },
         program_studi: {
            select: {
               id: true,
               kode: true,
            },
         },
      },
   });
};

export const getMatakuliahRepository = async (prisma: PrismaClient, kode: string[]) => {
   return await prisma.matakuliah.findMany({
      where: {
         kode: {
            in: kode,
         },
      },
      select: {
         id: true,
         kode: true,
      },
   });
};

export const syncMatakuliahKurikulumRepository = async (prisma: PrismaClient, payload: MatakuliahKurikulumPayload[]) => {
   return await prisma.matakuliah_kurikulum.createMany({
      data: payload,
      skipDuplicates: true,
   });
};
