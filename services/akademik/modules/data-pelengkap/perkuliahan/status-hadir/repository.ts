import { PrismaClient } from "../../../../../../generated/prisma/client";
import { StatusHadirPayload } from "../../../../../types/status_hadir";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const queries = {
      data: prisma.status_hadir.findMany({
         orderBy: { id: "asc" },
         take,
         skip,
         select: {
            id: true,
            kode: true,
            nama: true,
            terhitung_hadir: true,
            berlaku_untuk_dosen: true,
            berlaku_untuk_mahasiswa: true,
         },
      }),
      total: prisma.status_hadir.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.status_hadir.findUnique({
      where: { id },
      select: {
         id: true,
         kode: true,
         nama: true,
         terhitung_hadir: true,
         berlaku_untuk_dosen: true,
         berlaku_untuk_mahasiswa: true,
      },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: StatusHadirPayload) => {
   return await prisma.status_hadir.update({
      where: { id },
      data: payload,
   });
};
