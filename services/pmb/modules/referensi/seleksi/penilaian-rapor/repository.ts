import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { PenilaianRaporPayload } from "../../../../../types/penilaian_rapor";

const selectFields = {
   id: true,
   kode: true,
   nama: true,
   id_jenis_penilaian_rapor: true,
   id_mata_pelajaran_seleksi: true,
   keterangan: true,
   jenis_penilaian_rapor: {
      select: { id: true, nama: true },
   },
   mata_pelajaran_seleksi: {
      select: { id: true, nama: true },
   },
} as const;

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.penilaian_rapor.findMany({
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { kode: "asc" },
      }),
      total: prisma.penilaian_rapor.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: PenilaianRaporPayload) => {
   return await prisma.penilaian_rapor.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_penilaian_rapor: string, payload: PenilaianRaporPayload) => {
   return await prisma.penilaian_rapor.update({
      where: { id: id_penilaian_rapor },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_penilaian_rapor: string) => {
   return await prisma.penilaian_rapor.delete({
      where: { id: id_penilaian_rapor },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_penilaian_rapor: string) => {
   return await prisma.penilaian_rapor.findUnique({
      where: { id: id_penilaian_rapor },
      select: selectFields,
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const [jenis_penilaian_rapor, mata_pelajaran_seleksi] = await Promise.all([
      prisma.jenis_penilaian_rapor.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      prisma.mata_pelajaran_seleksi.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
   ]);

   return { jenis_penilaian_rapor, mata_pelajaran_seleksi };
};
