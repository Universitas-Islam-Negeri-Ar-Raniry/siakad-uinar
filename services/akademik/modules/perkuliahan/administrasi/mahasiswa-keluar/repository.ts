import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { LulusDoPayload } from "../../../../../types/lulus_do";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: { take: number; skip: number; search?: string; id_periode?: number; id_program_studi?: string; angkatan?: number },
) => {
   const queries = {
      data: prisma.lulus_do.findMany({
         take: filter.take,
         skip: filter.skip,
         where: {
            id_jenis_keluar: {
               not: "1",
            },
            ...(filter.id_periode &&
               filter.id_periode > 0 && {
                  id_periode_keluar: filter.id_periode,
               }),
            ...(filter.search && {
               OR: [
                  {
                     riwayat_pendidikan: {
                        nim: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
                  {
                     riwayat_pendidikan: {
                        mahasiswa: {
                           nama_mahasiswa: {
                              contains: filter.search,
                              mode: "insensitive",
                           },
                        },
                     },
                  },
               ],
            }),
            ...(filter.id_program_studi && {
               riwayat_pendidikan: {
                  id_prodi: filter.id_program_studi,
               },
            }),
            ...(filter.angkatan &&
               filter.angkatan > 0 && {
                  riwayat_pendidikan: {
                     angkatan: filter.angkatan,
                  },
               }),
         },
         select: {
            riwayat_pendidikan: {
               select: {
                  nim: true,
                  mahasiswa: {
                     select: {
                        nama_mahasiswa: true,
                     },
                  },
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
            jenis_keluar: {
               select: {
                  nama: true,
               },
            },
            periode: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      total: prisma.lulus_do.count({
         where: {
            id_jenis_keluar: {
               not: "1",
            },
            ...(filter.id_periode &&
               filter.id_periode > 0 && {
                  id_periode_keluar: filter.id_periode,
               }),
            ...(filter.search && {
               OR: [
                  {
                     riwayat_pendidikan: {
                        nim: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
                  {
                     riwayat_pendidikan: {
                        mahasiswa: {
                           nama_mahasiswa: {
                              contains: filter.search,
                              mode: "insensitive",
                           },
                        },
                     },
                  },
               ],
            }),
            ...(filter.id_program_studi && {
               riwayat_pendidikan: {
                  id_prodi: filter.id_program_studi,
               },
            }),
            ...(filter.angkatan &&
               filter.angkatan > 0 && {
                  riwayat_pendidikan: {
                     angkatan: filter.angkatan,
                  },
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
      jenis_keluar: prisma.jenis_keluar.findMany({
         orderBy: {
            nama: "asc",
         },
         where: {
            id: {
               not: "1",
            },
         },
         select: {
            id: true,
            nama: true,
         },
      }),
      periode: prisma.periode
         .findMany({
            orderBy: {
               id_periode: "desc",
            },
            select: {
               id_periode: true,
               nama: true,
            },
         })
         .then((items) => items.filter((item) => !String(item.id_periode).endsWith("3"))),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getCariMahasiswaRepository = async (prisma: PrismaClient, filter: { search: string }) => {
   return await prisma.riwayat_pendidikan.findMany({
      take: 20,
      where: {
         lulus_do: null,
         ...(filter.search && {
            OR: [
               {
                  mahasiswa: {
                     nama_mahasiswa: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
               },
               {
                  nim: {
                     contains: filter.search,
                     mode: "insensitive",
                  },
               },
            ],
         }),
      },
      select: {
         id: true,
         nim: true,
         mahasiswa: {
            select: {
               nama_mahasiswa: true,
            },
         },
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
   });
};

export const submitMahasiswaLulusDORepository = async (prisma: PrismaClient, payload: LulusDoPayload) => {
   return await prisma.lulus_do.upsert({
      where: { id_riwayat_pendidikan: payload.id_riwayat_pendidikan },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const getOptionsListRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode
         .findMany({
            orderBy: {
               id_periode: "desc",
            },
            select: {
               id_periode: true,
               nama: true,
            },
         })
         .then((items) => items.filter((item) => !String(item.id_periode).endsWith("3"))),
      program_studi: prisma.program_studi.findMany({
         orderBy: [
            {
               tingkat_pend: {
                  jenjang: "asc",
               },
            },
            {
               nama: "asc",
            },
         ],
         select: {
            id: true,
            nama: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
         },
      }),
      angkatan: prisma.riwayat_pendidikan.groupBy({
         by: ["angkatan"],
         orderBy: {
            angkatan: "desc",
         },
      }),
      jenis_keluar: prisma.jenis_keluar.findMany({
         orderBy: {
            nama: "asc",
         },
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
