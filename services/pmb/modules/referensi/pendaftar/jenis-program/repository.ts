import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { JenisProgramPayload } from "../../../../../types/jenis_program";

const selectFields = {
   id: true,
   kode: true,
   nama: true,
   ipc: true,
} as const;

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.jenis_program.findMany({
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { kode: "asc" },
      }),
      total: prisma.jenis_program.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: JenisProgramPayload) => {
   return await prisma.jenis_program.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_jenis_program: string, payload: JenisProgramPayload) => {
   return await prisma.jenis_program.update({
      where: { id: id_jenis_program },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_jenis_program: string) => {
   return await prisma.jenis_program.delete({
      where: { id: id_jenis_program },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_jenis_program: string) => {
   return await prisma.jenis_program.findUnique({
      where: { id: id_jenis_program },
      select: selectFields,
   });
};
