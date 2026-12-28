import { PrismaClient } from "../../../../../../generated/prisma/client";
import { KelompokAktivitasMahasiswaPayload } from "../../../../../types/kelompok_aktivitas_mahasiswa";
import { DateHelper } from "../../../../common/date";
import { querystring } from "../../../../common/querystring";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.kelompok_aktivitas_mahasiswa.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
            nama_en: true,
            poin: true,
            aktif: true,
            jenis_aktivitas_mahasiswa: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      total: prisma.kelompok_aktivitas_mahasiswa.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: KelompokAktivitasMahasiswaPayload) => {
   return await prisma.kelompok_aktivitas_mahasiswa.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: KelompokAktivitasMahasiswaPayload) => {
   return await prisma.kelompok_aktivitas_mahasiswa.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kelompok_aktivitas_mahasiswa.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kelompok_aktivitas_mahasiswa.findUnique({
      where: { id },
      select: {
         id: true,
         id_jenis_aktivitas_mahasiswa: true,
         jenis_aktivitas_mahasiswa: {
            select: {
               nama: true,
            },
         },
         id_parent: true,
         nama: true,
         nama_en: true,
         poin: true,
         aktif: true,
         kelompok_aktivitas_mahasiswa: {
            select: {
               nama: true,
            },
         },
         jenis_prestasi: {
            select: {
               nama: true,
            },
         },
         id_jenis_prestasi: true,
      },
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      kelompok_aktivitas_mahasiswa: prisma.kelompok_aktivitas_mahasiswa.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
      jenis_aktivitas_mahasiswa: prisma.jenis_aktivitas_mahasiswa.findMany({
         where: {
            untuk_kampus_merdeka: false,
         },
         select: {
            id: true,
            nama: true,
         },
      }),
      jenis_prestasi: prisma.jenis_prestasi.findMany({
         orderBy: { nama: "asc" },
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
