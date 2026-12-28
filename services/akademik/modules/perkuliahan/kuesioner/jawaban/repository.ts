import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { PilihanJawabanKuesionerPayload } from "../../../../../types/pilihan_jawaban_kuesioner";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search: string;
      id_periode: number | null;
      id_tingkat_pend: string | null;
   },
) => {
   const queries = {
      data: prisma.pilihan_jawaban_kuesioner.findMany({
         take: filter.take,
         skip: filter.skip,
         where: {
            ...(filter.search && {
               OR: [
                  {
                     jawaban: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
               ],
            }),
            ...(filter.id_periode && {
               id_periode: filter.id_periode,
            }),
            ...(filter.id_tingkat_pend && {
               id_tingkat_pend: filter.id_tingkat_pend,
            }),
         },
         select: {
            id: true,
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
            jawaban: true,
            nilai: true,
         },
      }),
      total: prisma.pilihan_jawaban_kuesioner.count({
         where: {
            ...(filter.search && {
               OR: [
                  {
                     jawaban: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
               ],
            }),
            ...(filter.id_periode && {
               id_periode: filter.id_periode,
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

export const getDetailRepository = async (prisma: PrismaClient, id_pilihan_jawaban_kuesioner: string) => {
   return await prisma.pilihan_jawaban_kuesioner.findUnique({
      where: {
         id: id_pilihan_jawaban_kuesioner,
      },
      select: {
         id: true,
         id_periode: true,
         id_tingkat_pend: true,
         jawaban: true,
         nilai: true,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: PilihanJawabanKuesionerPayload) => {
   return await prisma.pilihan_jawaban_kuesioner.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (
   prisma: PrismaClient,
   id_pilihan_jawaban_kuesioner: string,
   payload: PilihanJawabanKuesionerPayload,
) => {
   return await prisma.pilihan_jawaban_kuesioner.update({
      where: { id: id_pilihan_jawaban_kuesioner },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_pilihan_jawaban_kuesioner: string) => {
   return await prisma.pilihan_jawaban_kuesioner.delete({
      where: { id: id_pilihan_jawaban_kuesioner },
   });
};

export const getOptionsFormsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode_aktif: getPeriodeAktifRepository(prisma),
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

export const getDaftarPilihanJawabanSumberRepository = async (prisma: PrismaClient, filter: PilihanJawabanKuesionerPayload) => {
   return await prisma.pilihan_jawaban_kuesioner.findMany({
      where: {
         id_periode: filter.id_periode,
         id_tingkat_pend: filter.id_tingkat_pend,
      },
      select: {
         jawaban: true,
         nilai: true,
      },
   });
};

export const salinDataRepository = async (prisma: PrismaClient, payload: PilihanJawabanKuesionerPayload[]) => {
   return await prisma.pilihan_jawaban_kuesioner.createMany({
      data: payload,
   });
};
