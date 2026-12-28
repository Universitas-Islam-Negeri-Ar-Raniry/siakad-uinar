import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { PesertaYudisiumPayload } from "../../../../../types/peserta_yudisium";
import { FilterParams } from "./schema";
import { DateHelper } from "../../../../common/date";

export const getAllRepository = async (prisma: PrismaClient, filter: FilterParams) => {
   const searchOR = [
      {
         riwayat_pendidikan: {
            nim: {
               contains: filter.search,
               mode: "insensitive" as const,
            },
         },
      },
      {
         riwayat_pendidikan: {
            mahasiswa: {
               nama_mahasiswa: {
                  contains: filter.search,
                  mode: "insensitive" as const,
               },
            },
         },
      },
      {
         nomor_ijazah_nasional: {
            contains: filter.search,
            mode: "insensitive" as const,
         },
      },
      {
         nomor_ijazah_pt: {
            contains: filter.search,
            mode: "insensitive" as const,
         },
      },
      {
         nomor_sk_yudisium: {
            contains: filter.search,
            mode: "insensitive" as const,
         },
      },
      {
         nomor_skpi: {
            contains: filter.search,
            mode: "insensitive" as const,
         },
      },
      {
         nomor_transkrip: {
            contains: filter.search,
            mode: "insensitive" as const,
         },
      },
      {
         nirl: {
            contains: filter.search,
            mode: "insensitive" as const,
         },
      },
   ];

   const where = {
      ...(filter.id_periode_yudisium && {
         id_periode_yudisium: filter.id_periode_yudisium,
      }),
      ...(filter.search && { OR: searchOR }),
   };

   const queries = {
      data: prisma.peserta_yudisium.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: {
            id: true,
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
                  status_semester: {
                     take: 1,
                     orderBy: {
                        id_semester: "desc",
                     },
                     select: {
                        semester: true,
                        ipk_lulus: true,
                        sks_lulus: true,
                     },
                  },
               },
            },
            nomor_sk_yudisium: true,
            tanggal_sk_yudisium: true,
            nomor_ijazah_nasional: true,
            nomor_ijazah_pt: true,
            predikat_kelulusan: {
               select: {
                  nama_id: true,
               },
            },
            ipk: true,
         },
      }),
      total: prisma.peserta_yudisium.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const cariMahasiswaRepository = async (prisma: PrismaClient, filter: querystring & { take: number; skip: number }) => {
   return await prisma.riwayat_pendidikan
      .findMany({
         take: filter.take,
         skip: filter.skip,
         where: {
            id_jenis_keluar: null,
            ...(filter.search && {
               OR: [
                  {
                     nim: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
                  {
                     mahasiswa: {
                        nama_mahasiswa: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
               ],
            }),
         },
         select: {
            id: true,
            nim: true,
            id_prodi: true,
            mahasiswa: {
               select: {
                  nama_mahasiswa: true,
               },
            },
            status_semester: {
               orderBy: { id_semester: "desc" },
               select: {
                  id_semester: true,
                  ipk_lulus: true,
               },
            },
         },
      })
      .then((items) =>
         items.map((item) => {
            const { status_semester, ...valueRiwayatPendidikan } = item;

            return {
               ...valueRiwayatPendidikan,
               status_semester: status_semester.filter((ss) => !String(ss.id_semester).endsWith("3")) ?? [],
            };
         }),
      );
};

export const getPeriodeYudisiumRepository = async (prisma: PrismaClient, filter: { id_prodi: string; id_semester: number }) => {
   return await prisma.periode_yudisium.findMany({
      where: {
         id_periode: filter.id_semester,
         program_studi_yudisium: {
            some: {
               id_program_studi: filter.id_prodi,
            },
         },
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
   });
};

export const createRepository = async (prisma: PrismaClient, payload: PesertaYudisiumPayload) => {
   return await prisma.peserta_yudisium.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: PesertaYudisiumPayload) => {
   return await prisma.peserta_yudisium.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.peserta_yudisium.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_peserta_yudisium: string) => {
   return await prisma.peserta_yudisium.findUnique({
      where: {
         id: id_peserta_yudisium,
      },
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
            },
         },
         id_periode_yudisium: true,
         tanggal_keluar: true,
         tanggal_sk_yudisium: true,
         nomor_sk_yudisium: true,
         tanggal_ijazah: true,
         nomor_ijazah_pt: true,
         tanggal_transkrip: true,
         nomor_transkrip: true,
         nomor_skpi: true,
         tanggal_skpi: true,
         nomor_ijazah_nasional: true,
         nirl: true,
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
         id_predikat_kelulusan: true,
         ipk: true,
      },
   });
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode_yudisium: prisma.periode_yudisium.findMany({
         orderBy: {
            periode: { id_periode: "desc" },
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

export const getDetailRiwayatPendidikanMahasiswaRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: { id },
      select: {
         id_prodi: true,
         id_tahun_kurikulum: true,
      },
   });
};

export const getDaftarPredikatKelulusanRepository = async (
   prisma: PrismaClient,
   filter: {
      id_program_studi: string;
      id_tahun_kurikulum?: string | null;
   },
) => {
   if (!filter.id_tahun_kurikulum) {
      return null;
   }

   return await prisma.kurikulum_prodi.findUnique({
      where: {
         id_tahun_kurikulum_id_program_studi: {
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            id_program_studi: filter.id_program_studi,
         },
      },
      select: {
         predikat_kelulusan: {
            select: {
               id: true,
               ipk_minimal: true,
               ipk_maksimal: true,
            },
         },
      },
   });
};
