import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { MataPelajaranSeleksiPayload } from "../../../../../types/mata_pelajaran_seleksi";

const selectFields = {
   id: true,
   nama: true,
   min_lulus: true,
} as const;

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.mata_pelajaran_seleksi.findMany({
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { nama: "asc" },
      }),
      total: prisma.mata_pelajaran_seleksi.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: MataPelajaranSeleksiPayload) => {
   return await prisma.mata_pelajaran_seleksi.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_mata_pelajaran_seleksi: string, payload: MataPelajaranSeleksiPayload) => {
   return await prisma.mata_pelajaran_seleksi.update({
      where: { id: id_mata_pelajaran_seleksi },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_mata_pelajaran_seleksi: string) => {
   return await prisma.mata_pelajaran_seleksi.delete({
      where: { id: id_mata_pelajaran_seleksi },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_mata_pelajaran_seleksi: string) => {
   return await prisma.mata_pelajaran_seleksi.findUnique({
      where: { id: id_mata_pelajaran_seleksi },
      select: selectFields,
   });
};
