import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { JenisDokumenRplPayload } from "../../../../types/jenis_dokumen_rpl";

const selectFields = {
   id: true,
   kode: true,
   nama: true,
} as const;

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.jenis_dokumen_rpl.findMany({
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { kode: "asc" },
      }),
      total: prisma.jenis_dokumen_rpl.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: JenisDokumenRplPayload) => {
   return await prisma.jenis_dokumen_rpl.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_jenis_dokumen_rpl: string, payload: JenisDokumenRplPayload) => {
   return await prisma.jenis_dokumen_rpl.update({
      where: { id: id_jenis_dokumen_rpl },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_jenis_dokumen_rpl: string) => {
   return await prisma.jenis_dokumen_rpl.delete({
      where: { id: id_jenis_dokumen_rpl },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_jenis_dokumen_rpl: string) => {
   return await prisma.jenis_dokumen_rpl.findUnique({
      where: { id: id_jenis_dokumen_rpl },
      select: selectFields,
   });
};
