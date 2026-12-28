import { PrismaClient } from "../../../../../../generated/prisma/client";
import { periode_yudisiumWhereInput } from "../../../../../../generated/prisma/models";
import { DateHelper } from "../../../../common/date";
import { querystring } from "../../../../common/querystring";
import { PeriodeYudisiumPayload } from "../../../../../types/periode_yudisium";
import { ProgramStudiYudisiumPayload } from "../../../../../types/program_studi_yudisium";
import { FilterParams } from "./schema";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring & FilterParams) => {
   const whereOR: periode_yudisiumWhereInput[] = [
      {
         nama: {
            contains: filter.search,
            mode: "insensitive",
         },
      },
   ];

   const where: periode_yudisiumWhereInput = {
      ...(filter.id_periode && {
         id_periode: filter.id_periode,
      }),
      ...(filter.status && {
         status: filter.status,
      }),
      ...(filter.predikat_otomatis && {
         predikat_otomatis: filter.predikat_otomatis,
      }),
      ...(filter.search && {
         OR: whereOR,
      }),
   };

   const queries = {
      data: prisma.periode_yudisium.findMany({
         take: filter.take,
         skip: filter.skip,
         orderBy: { id_periode: "desc" },
         where,
         select: {
            id: true,
            nama: true,
            periode: {
               select: {
                  nama: true,
               },
            },
            program_studi_yudisium: {
               select: {
                  program_studi: {
                     select: {
                        nama: true,
                        tingkat_pend: {
                           select: {
                              jenjang: true,
                           },
                        },
                     },
                  },
               },
            },
            tanggal_akhir_pendaftaran: true,
            tanggal_awal_pendaftaran: true,
            status: true,
            predikat_otomatis: true,
         },
      }),
      total: prisma.periode_yudisium.count({
         where,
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

export const getOptionsFormsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode.findMany({
         take: 10,
         orderBy: {
            id_periode: "desc",
         },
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
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
            id_fakultas: true,
            fakultas: {
               select: {
                  nama: true,
               },
            },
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

export const createPeriodeYudisiumRepository = async (prisma: PrismaClient, payload: PeriodeYudisiumPayload) => {
   return await prisma.periode_yudisium.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: { id: true },
   });
};

export const updatePeriodeYudisiumRepository = async (prisma: PrismaClient, id: string, payload: PeriodeYudisiumPayload) => {
   return await prisma.periode_yudisium.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const upsertProgramStudiYudisiumRepository = async (prisma: PrismaClient, payload: ProgramStudiYudisiumPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.program_studi_yudisium.upsert({
            where: {
               id_periode_yudisium_id_program_studi: {
                  id_periode_yudisium: item.id_periode_yudisium,
                  id_program_studi: item.id_program_studi,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.$transaction(async (tx) => {
      await tx.program_studi_yudisium.deleteMany({
         where: {
            id_periode_yudisium: id,
         },
      });

      await tx.periode_yudisium.delete({
         where: { id },
      });
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.periode_yudisium.findUnique({
      where: {
         id,
      },
      select: {
         id: true,
         id_periode: true,
         nama: true,
         status: true,
         tanggal_awal_pendaftaran: true,
         tanggal_akhir_pendaftaran: true,
         predikat_otomatis: true,
         program_studi_yudisium: {
            select: {
               id: true,
               id_periode_yudisium: true,
               id_program_studi: true,
               program_studi: {
                  select: {
                     nama: true,
                     tingkat_pend: {
                        select: {
                           jenjang: true,
                        },
                     },
                  },
               },
            },
         },
      },
   });
};

export const getSebaranProdiRepository = async (prisma: PrismaClient, id_periode_yudisium: string) => {
   return await prisma.program_studi_yudisium.findMany({
      where: { id_periode_yudisium },
      select: {
         id: true,
         id_program_studi: true,
      },
   });
};

export const deleteSebaranProdiRepository = async (prisma: PrismaClient, id: string[]) => {
   return await prisma.program_studi_yudisium.deleteMany({
      where: { id: { in: id } },
   });
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode.findMany({
         orderBy: {
            id_periode: "desc",
         },
         select: {
            id_periode: true,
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
