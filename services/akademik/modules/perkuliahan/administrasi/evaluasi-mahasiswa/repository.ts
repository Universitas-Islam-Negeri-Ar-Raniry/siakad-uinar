import { PrismaClient } from "../../../../../../generated/prisma/client";
import { v_evaluasi_mahasiswaWhereInput } from "../../../../../../generated/prisma/models";
import { GetAllFilter } from "./schema";

export const getAllRepository = async (prisma: PrismaClient, filter: GetAllFilter) => {
   const whereOR: v_evaluasi_mahasiswaWhereInput[] = [
      {
         nim: {
            contains: filter.search,
            mode: "insensitive",
         },
      },
      {
         nama_mahasiswa: {
            contains: filter.search,
            mode: "insensitive",
         },
      },
   ];

   const where: v_evaluasi_mahasiswaWhereInput = {
      ...(filter.id_periode_masuk && {
         id_periode_masuk: filter.id_periode_masuk,
      }),
      ...(filter.id_fakultas && {
         id_fakultas: filter.id_fakultas,
      }),
      ...(filter.id_prodi && {
         id_prodi: filter.id_prodi,
      }),
      ...(filter.search && {
         OR: whereOR,
      }),
      ...(filter.status &&
         filter.status === "ipk_2" && {
            ipk_lulus: {
               lte: 2,
            },
         }),
   };

   const queries = {
      data: prisma.v_evaluasi_mahasiswa.findMany({
         take: filter.take,
         skip: filter.skip,
         orderBy: {
            nim: "asc",
         },
         where,
      }),
      total: prisma.v_evaluasi_mahasiswa.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode.findMany({
         orderBy: { id_periode: "asc" },
         select: {
            id_periode: true,
            nama: true,
         },
      }),
      program_studi: prisma.program_studi.findMany({
         orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
         select: {
            id: true,
            nama: true,
            id_fakultas: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
         },
      }),
      fakultas: prisma.fakultas.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};
