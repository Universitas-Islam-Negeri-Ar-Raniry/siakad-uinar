import { PrismaClient } from "../../../../../../generated/prisma/client";
import { FilterParams } from "./schema";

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

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search: string;
   } & FilterParams,
) => {
   const queries = {
      data: prisma.status_semester.findMany({
         take: filter.take,
         skip: filter.skip,
         where: {
            id_semester: filter.id_periode,
            id_status_mahasiswa: {
               in: ["G", "M"],
            },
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
            ...(filter.id_status_mahasiswa && {
               id_status_mahasiswa: filter.id_status_mahasiswa,
            }),
         },
         select: {
            id: true,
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
            status_mahasiswa: {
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
      total: prisma.status_semester.count({
         where: {
            id_semester: filter.id_periode,
            id_status_mahasiswa: {
               in: ["G", "M"],
            },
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
            ...(filter.id_status_mahasiswa && {
               id_status_mahasiswa: filter.id_status_mahasiswa,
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
      program_studi: prisma.program_studi.findMany({
         orderBy: [
            {
               tingkat_pend: { jenjang: "asc" },
            },
            { nama: "asc" },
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
      status_mahasiswa: prisma.status_mahasiswa.findMany({
         where: {
            id: {
               in: ["G", "M"],
            },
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

export const getDetailRepository = async (prisma: PrismaClient, id_status_semester: string) => {
   return await prisma.status_semester.findUnique({
      where: {
         id: id_status_semester,
      },
   });
};
