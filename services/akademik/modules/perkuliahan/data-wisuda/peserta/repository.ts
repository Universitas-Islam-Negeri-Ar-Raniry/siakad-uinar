import { PrismaClient } from "../../../../../../generated/prisma/client";
import { peserta_yudisiumWhereInput } from "../../../../../../generated/prisma/models";
import { PesertaWisudaPayload } from "../../../../../types/peserta_wisuda";
import { DateHelper } from "../../../../common/date";
import { querystring } from "../../../../common/querystring";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.peserta_wisuda.findMany({
         take: filter.take,
         skip: filter.skip,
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
                  angkatan: true,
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
            peserta_yudisium: {
               select: {
                  periode_yudisium: {
                     select: {
                        nama: true,
                        periode: {
                           select: {
                              nama: true,
                           },
                        },
                     },
                  },
               },
            },
            ipk: true,
            setuju_ikut_wisuda: true,
            validasi_mengikuti_wisuda: true,
            hadir_dalam_wisuda: true,
         },
      }),
      total: prisma.peserta_wisuda.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode_wisuda: prisma.periode_wisuda.findMany({
         orderBy: {
            id_periode: "desc",
         },
         select: {
            id: true,
            nama: true,
            periode: {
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

export const cariMahasiswaRepository = async (prisma: PrismaClient, keyword: string) => {
   const whereOR: peserta_yudisiumWhereInput[] = [
      {
         riwayat_pendidikan: {
            nim: {
               contains: keyword,
               mode: "insensitive",
            },
         },
      },
      {
         riwayat_pendidikan: {
            mahasiswa: {
               nama_mahasiswa: {
                  contains: keyword,
                  mode: "insensitive",
               },
            },
         },
      },
   ];

   const where: peserta_yudisiumWhereInput = {
      ...(whereOR && { OR: whereOR }),
      tanggal_keluar: {
         not: null,
      },
   };

   return await prisma.peserta_yudisium.findMany({
      take: 25,
      where,
      select: {
         id: true,
         id_riwayat_pendidikan: true,
         riwayat_pendidikan: {
            select: {
               nim: true,
               mahasiswa: {
                  select: {
                     nama_mahasiswa: true,
                  },
               },
               angkatan: true,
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
         periode_yudisium: {
            select: {
               nama: true,
               periode: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
         ipk: true,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: PesertaWisudaPayload) => {
   return await prisma.peserta_wisuda.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: PesertaWisudaPayload) => {
   return await prisma.peserta_wisuda.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.peserta_wisuda.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.peserta_wisuda.findUnique({
      where: { id },
      select: {
         id: true,
         id_riwayat_pendidikan: true,
         riwayat_pendidikan: {
            select: {
               nim: true,
               mahasiswa: {
                  select: {
                     nama_mahasiswa: true,
                  },
               },
               angkatan: true,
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
         id_periode_wisuda: true,
         periode_wisuda: {
            select: {
               nama: true,
               periode: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
         setuju_ikut_wisuda: true,
         validasi_mengikuti_wisuda: true,
         hadir_dalam_wisuda: true,
         jumlah_undangan: true,
         ipk: true,
         id_peserta_yudisium: true,
         peserta_yudisium: {
            select: {
               periode_yudisium: {
                  select: {
                     nama: true,
                     periode: {
                        select: {
                           nama: true,
                        },
                     },
                  },
               },
            },
         },
      },
   });
};
