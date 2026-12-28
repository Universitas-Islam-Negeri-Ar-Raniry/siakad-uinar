import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { KrsDetailPayload } from "../../../../../types/krs_detail";

export const getTotalKRSDetailRepository = async (prisma: PrismaClient) => {
   return await prisma.krs_detail.count();
};

/** Raw SQL: skema `migrasi_uuid` tidak ada di schema.prisma, sehingga tidak punya model Prisma. ID lama dikirim sebagai parameter. */
export const getMappedKRSDetailIDRepository = async (prisma: PrismaClient, oldID: number) => {
   const rows = await prisma.$queryRaw<{ new_id: string }[]>`
      SELECT new_id::text AS new_id
      FROM migrasi_uuid.peta_id
      WHERE tbl = 'krs_detail' AND old_id = ${oldID}
   `;

   return rows[0]?.new_id;
};

export const getDataKRSDetailRepository = async (prisma: PrismaClient, lastID?: string) => {
   return await prisma.krs_detail.findMany({
      take: 10,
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
         krs: {
            select: {
               id_periode: true,
               riwayat_pendidikan: {
                  select: {
                     nim: true,
                  },
               },
            },
         },
         kelas_kuliah: {
            select: {
               matakuliah: {
                  select: {
                     kode: true,
                  },
               },
            },
         },
      },
   });
};

export const updateKRSDetailRepository = async (prisma: PrismaClient, payload: Array<Partial<KrsDetailPayload> & { id: string }>) => {
   return await prisma.$transaction(
      payload.map(({ id, ...data }) =>
         prisma.krs_detail.update({
            where: {
               id,
            },
            data: { ...data, nilai_detail: data.nilai_detail as Prisma.InputJsonValue },
         }),
      ),
   );
};
