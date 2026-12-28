import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { PertanyaanKuesionerPayload } from "../../../../../types/pertanyaan_kuesioner";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search?: string;
      id_periode: number;
      id_kategori_edom: number;
      id_tingkat_pend?: string;
   },
) => {
   const queries = {
      data: prisma.pertanyaan_kuesioner.findMany({
         take: filter.take,
         skip: filter.skip,
         where: {
            ...(filter.search && {
               OR: [
                  {
                     pertanyaan: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
               ],
            }),
            ...(filter.id_periode && {
               id_periode: filter.id_periode,
            }),
            ...(filter.id_kategori_edom && {
               id_kategori_edom: filter.id_kategori_edom,
            }),
            ...(filter.id_tingkat_pend && {
               id_tingkat_pend: filter.id_tingkat_pend,
            }),
         },
         select: {
            id: true,
            pertanyaan: true,
            kategori_edom: {
               select: {
                  nama: true,
               },
            },
            periode: {
               select: {
                  nama: true,
               },
            },
            tingkat_pend: {
               select: {
                  keterangan: true,
               },
            },
         },
      }),
      total: prisma.pertanyaan_kuesioner.count({
         where: {
            ...(filter.search && {
               OR: [
                  {
                     pertanyaan: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
               ],
            }),
            ...(filter.id_periode && {
               id_periode: filter.id_periode,
            }),
            ...(filter.id_kategori_edom && {
               id_kategori_edom: filter.id_kategori_edom,
            }),
            ...(filter.id_tingkat_pend && {
               id_tingkat_pend: filter.id_tingkat_pend,
            }),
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
      kategori_edom: prisma.kategori_edom.findMany({
         orderBy: {
            nama: "asc",
         },
         select: {
            id: true,
            nama: true,
         },
      }),
      tingkat_pend: prisma.tingkat_pend.findMany({
         orderBy: {
            keterangan: "asc",
         },
         select: {
            id: true,
            keterangan: true,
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

export const getFormsOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode.findFirst({
         where: {
            status: "AKTIF",
         },
         select: {
            id_periode: true,
         },
      }),
      kategori_edom: prisma.kategori_edom.findMany({
         orderBy: {
            nama: "asc",
         },
         select: {
            id: true,
            nama: true,
         },
      }),
      tingkat_pend: prisma.tingkat_pend.findMany({
         orderBy: {
            keterangan: "asc",
         },
         select: {
            id: true,
            keterangan: true,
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

export const getDetailRepository = async (prisma: PrismaClient, id_pertanyaan_kuesioner: string) => {
   return await prisma.pertanyaan_kuesioner.findUnique({
      where: {
         id: id_pertanyaan_kuesioner,
      },
      select: {
         id: true,
         pertanyaan: true,
         id_kategori_edom: true,
         id_periode: true,
         id_tingkat_pend: true,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: PertanyaanKuesionerPayload) => {
   return await prisma.pertanyaan_kuesioner.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_pertanyaan_kuesioner: string, payload: PertanyaanKuesionerPayload) => {
   return await prisma.pertanyaan_kuesioner.update({
      where: { id: id_pertanyaan_kuesioner },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_pertanyaan_kuesioner: string) => {
   return await prisma.pertanyaan_kuesioner.delete({
      where: { id: id_pertanyaan_kuesioner },
   });
};

export const getPeriodeAktifRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      select: {
         id_periode: true,
      },
   });
};

export const getSumberDataPenyalinanRepository = async (
   prisma: PrismaClient,
   filter: {
      id_kategori_edom: number;
      id_periode: number;
      id_tingkat_pend?: string;
   },
) => {
   return await prisma.pertanyaan_kuesioner.findMany({
      where: {
         id_kategori_edom: filter.id_kategori_edom,
         id_periode: filter.id_periode,
         id_tingkat_pend: filter.id_tingkat_pend,
      },
      select: {
         pertanyaan: true,
      },
   });
};

export const submitSalinDataRepository = async (prisma: PrismaClient, payload: PertanyaanKuesionerPayload[]) => {
   return await prisma.pertanyaan_kuesioner.createMany({
      data: payload,
      skipDuplicates: true,
   });
};
