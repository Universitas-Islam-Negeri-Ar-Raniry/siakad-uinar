import { PrismaClient } from "../../../../../../generated/prisma/client";
import { manajemen_capaianWhereInput } from "../../../../../../generated/prisma/models";
import { DateHelper } from "../../../../common/date";
import { KurikulumProdi } from "../../../../../types/kurikulum_prodi";
import { ManajemenCapaian, ManajemenCapaianPayload } from "../../../../../types/manajemen_capaian";
import { ManajemenCplPayload } from "../../../../../types/manajemen_cpl";
import { ManajemenPlPayload } from "../../../../../types/manajemen_pl";
import { PemetaanCplMk, PemetaanCplMkPayload } from "../../../../../types/pemetaan_cpl_mk";
import { PemetaanPlCpl } from "../../../../../types/pemetaan_pl_cpl";
import { GetAllFilter } from "./schema";

export const getAllRepository = async (prisma: any, filter: GetAllFilter) => {
   const whereOR: manajemen_capaianWhereInput[] = [
      {
         program_studi: {
            nama: {
               contains: filter.search,
               mode: "insensitive",
            },
         },
      },
      {
         program_studi: {
            pejabat_program_studi: {
               ketua: {
                  contains: filter.search,
                  mode: "insensitive",
               },
            },
         },
      },
      {
         program_studi: {
            pejabat_program_studi: {
               nama_ketua: {
                  contains: filter.search,
                  mode: "insensitive",
               },
            },
         },
      },
   ];

   const where: manajemen_capaianWhereInput = {
      ...(filter.id_program_studi && {
         id_program_studi: filter.id_program_studi,
      }),
      ...(filter.id_tahun_kurikulum && {
         id_tahun_kurikulum: filter.id_tahun_kurikulum,
      }),
      ...(filter.search && {
         OR: whereOR,
      }),
   };

   const [data, total] = await Promise.all([
      prisma.manajemen_capaian.findMany({
         take: filter.take,
         skip: filter.skip,
         orderBy: {
            id: "desc",
         },
         where,
         select: {
            id: true,
            tahun_kurikulum: {
               select: {
                  tahun: true,
               },
            },
            program_studi: {
               select: {
                  id: true,
                  nama: true,
                  tingkat_pend: {
                     select: {
                        jenjang: true,
                     },
                  },
                  pejabat_program_studi: {
                     select: {
                        ketua: true,
                        nama_ketua: true,
                        sekretaris: true,
                        nama_sekretaris: true,
                     },
                  },
               },
            },
            id_program_studi: true,
            id_tahun_kurikulum: true,
            _count: {
               select: {
                  manajemen_pl: true,
                  manajemen_cpl: true,
               },
            },
         },
      }),
      prisma.manajemen_capaian.count({ where }),
   ]);

   const capaianIds = (data as Array<ManajemenCapaian>).map((d) => d.id);

   const [plTerisi, mkTerisi, kurikulumList] = await Promise.all([
      /*
      |--------------------------------------------------------------------------
      | COUNT DISTINCT PL TERISI
      |--------------------------------------------------------------------------
      */

      prisma.pemetaan_pl_cpl.groupBy({
         by: ["id_manajemen_capaian", "id_manajemen_pl"],
         where: {
            id_manajemen_capaian: {
               in: capaianIds,
            },
            nilai: {
               gt: 0,
            },
         },
      }),

      /*
      |--------------------------------------------------------------------------
      | COUNT DISTINCT MK TERISI
      |--------------------------------------------------------------------------
      */

      prisma.pemetaan_cpl_mk.groupBy({
         by: ["id_manajemen_capaian", "id_matakuliah"],
         where: {
            id_manajemen_capaian: {
               in: capaianIds,
            },
            is_digunakan: "IYA",
         },
      }),

      /*
      |--------------------------------------------------------------------------
      | TOTAL MATKUL PER KURIKULUM
      |--------------------------------------------------------------------------
      */

      prisma.kurikulum_prodi.findMany({
         where: {
            OR: (data as Array<KurikulumProdi>).map((d) => ({
               id_program_studi: d.id_program_studi,
               id_tahun_kurikulum: d.id_tahun_kurikulum,
            })),
         },
         select: {
            id: true,
            id_program_studi: true,
            id_tahun_kurikulum: true,
            matakuliah_kurikulum: {
               select: {
                  id: true,
               },
            },
         },
      }),
   ]);

   /*
   |--------------------------------------------------------------------------
   | BUILD MAP RESULT
   |--------------------------------------------------------------------------
   */

   const plMap: Record<string, number> = {};
   const mkMap: Record<string, number> = {};

   (plTerisi as Array<PemetaanPlCpl>).forEach((row) => {
      plMap[row.id_manajemen_capaian] = (plMap[row.id_manajemen_capaian] ?? 0) + 1;
   });

   (mkTerisi as Array<PemetaanCplMk>).forEach((row) => {
      mkMap[row.id_manajemen_capaian] = (mkMap[row.id_manajemen_capaian] ?? 0) + 1;
   });

   /*
   |--------------------------------------------------------------------------
   | MAP TOTAL MK PER CAPAIAN
   |--------------------------------------------------------------------------
   */

   const totalMkMap: Record<string, number> = {};

   (kurikulumList as Array<KurikulumProdi>).forEach((k) => {
      const key = `${k.id_program_studi}_${k.id_tahun_kurikulum}`;

      totalMkMap[key] = k.matakuliah_kurikulum.length;
   });

   /*
   |--------------------------------------------------------------------------
   | FINAL RESULT
   |--------------------------------------------------------------------------
   */

   const finalData = (
      data as (ManajemenCapaian & {
         _count: {
            manajemen_pl: number;
            manajemen_cpl: number;
         };
      })[]
   ).map((item) => {
      const totalPL = item._count.manajemen_pl ?? 0;

      const totalMK = totalMkMap[`${item.id_program_studi}_${item.id_tahun_kurikulum}`] ?? 0;

      const plTerisiCount = plMap[item.id] ?? 0;

      const mkTerisiCount = mkMap[item.id] ?? 0;

      return {
         ...item,
         persentase_pl_cpl: (totalPL === 0 ? 0 : (plTerisiCount / totalPL) * 100).toFixed(0),
         persentase_cpl_mk: (totalMK === 0 ? 0 : (mkTerisiCount / totalMK) * 100).toFixed(0),
      };
   });

   return {
      data: finalData,
      total,
   };
};

export const getDetailRepository = async (prisma: any, id: string) => {
   return await prisma.manajemen_capaian.findUnique({
      where: { id },
      select: {
         id: true,
         id_tahun_kurikulum: true,
         id_program_studi: true,
         tahun_kurikulum: {
            select: {
               tahun: true,
            },
         },
         program_studi: {
            select: {
               kode: true,
               nama: true,
               tingkat_pend: {
                  select: {
                     jenjang: true,
                  },
               },
               fakultas: {
                  select: {
                     nama: true,
                  },
               },
               pejabat_program_studi: {
                  select: {
                     nama_ketua: true,
                     nama_sekretaris: true,
                  },
               },
            },
         },
      },
   });
};

export const checkUniqueRepository = async (prisma: any, id_tahun_kurikulum: string, id_program_studi: string) => {
   return await prisma.manajemen_capaian.count({
      where: { id_tahun_kurikulum, id_program_studi },
   });
};

export const createRepository = async (prisma: any, data: ManajemenCapaianPayload) => {
   return await prisma.manajemen_capaian.create({
      data,
   });
};

export const deleteRepository = async (prisma: any, id: string) => {
   return await prisma.manajemen_capaian.delete({
      where: { id },
   });
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const [tahun_kurikulum, program_studi] = await Promise.all([
      prisma.tahun_kurikulum.findMany({
         orderBy: {
            tahun: "desc",
         },
         select: {
            id: true,
            tahun: true,
         },
      }),
      prisma.program_studi.findMany({
         orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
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
   ]);

   return { tahun_kurikulum, program_studi };
};

export const getAllManajemenPLRepository = async (prisma: PrismaClient, id_manajemen_capaian: string, id_tahun_kurikulum: string) => {
   const [data, total] = await Promise.all([
      prisma.manajemen_pl.findMany({
         orderBy: { kode: "asc" },
         where: { id_manajemen_capaian, id_tahun_kurikulum },
         select: {
            id: true,
            id_manajemen_capaian: true,
            kode: true,
            profil_lulusan: true,
            deskripsi: true,
            deskripsi_en: true,
            profesi_lulusan: true,
         },
      }),
      prisma.manajemen_pl.count({ where: { id_manajemen_capaian, id_tahun_kurikulum } }),
   ]);

   return { data, total };
};

export const getAllManajemenCPLRepository = async (prisma: PrismaClient, id_manajemen_capaian: string, id_tahun_kurikulum: string) => {
   const [data, total] = await Promise.all([
      prisma.manajemen_cpl.findMany({
         where: { id_manajemen_capaian, id_tahun_kurikulum },
         orderBy: { kode: "asc" },
         select: {
            kategori_cpl: {
               select: {
                  nama: true,
               },
            },
            id: true,
            kode: true,
            deskripsi: true,
            deskripsi_en: true,
            target: true,
         },
      }),
      prisma.manajemen_cpl.count({ where: { id_manajemen_capaian, id_tahun_kurikulum } }),
   ]);

   return { data, total };
};

export const checkManajemenPLUniqueRepository = async (prisma: PrismaClient, id_manajemen_capaian: string, kode: string) => {
   return await prisma.manajemen_pl.count({
      where: {
         id_manajemen_capaian,
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const checkUpdateManajemenPLUniqueRepository = async (
   prisma: PrismaClient,
   id_manajemen_pl: string,
   id_manajemen_capaian: string,
   kode: string,
) => {
   return await prisma.manajemen_pl.count({
      where: {
         id_manajemen_capaian,
         kode: {
            equals: kode,
            mode: "insensitive",
         },
         id: { not: id_manajemen_pl },
      },
   });
};

export const createManajemenPLRepository = async (prisma: any, data: ManajemenPlPayload) => {
   return await prisma.manajemen_pl.create({ data });
};

export const updateManajemenPLRepository = async (prisma: any, id: string, id_manajemen_capaian: string, data: ManajemenPlPayload) => {
   return await prisma.manajemen_pl.update({
      where: { id, id_manajemen_capaian },
      data,
   });
};

export const deleteManajemenPLRepository = async (prisma: any, id_manajemen_pl: string) => {
   return await prisma.manajemen_pl.delete({ where: { id: id_manajemen_pl } });
};

export const getDetailManajemenPLRepository = async (prisma: any, id_manajemen_pl: string) => {
   return await prisma.manajemen_pl.findUnique({
      where: { id: id_manajemen_pl },
      select: {
         id: true,
         id_manajemen_capaian: true,
         kode: true,
         profil_lulusan: true,
         deskripsi: true,
         deskripsi_en: true,
         profesi_lulusan: true,
         id_tahun_kurikulum: true,
      },
   });
};

export const getOptionsManajemenCPLRepository = async (prisma: PrismaClient) => {
   const [kategori_cpl] = await Promise.all([prisma.kategori_cpl.findMany({ orderBy: { nama: "asc" } })]);

   return { kategori_cpl };
};

export const checkManajemenCplUnique = async (prisma: PrismaClient, id_manajemen_capaian: string, kode: string) => {
   return await prisma.manajemen_cpl.count({
      where: {
         id_manajemen_capaian,
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const checkUpdateManajemenCplUnique = async (prisma: any, id: string, id_manajemen_capaian: string, kode: string) => {
   return await prisma.manajemen_cpl.count({
      where: {
         id_manajemen_capaian,
         kode: {
            equals: kode,
            mode: "insensitive",
         },
         id: { not: id },
      },
   });
};

export const createManajemenCPLRepository = async (prisma: any, data: ManajemenCplPayload) => {
   const { id_kategori_cpl, id_manajemen_capaian, id_tahun_kurikulum, target, ...rest } = data;
   return await prisma.manajemen_cpl.create({
      data: {
         ...rest,
         target: target ?? 0,
         kategori_cpl: { connect: { id: id_kategori_cpl } },
         manajemen_capaian: { connect: { id: id_manajemen_capaian } },
         tahun_kurikulum: { connect: { id: id_tahun_kurikulum } },
      },
   });
};

export const updateManajemenCPLRepository = async (prisma: any, id_manajemen_capaian: string, id: string, data: ManajemenCplPayload) => {
   const { id_kategori_cpl, id_manajemen_capaian: dataIdManajemenCapaian, id_tahun_kurikulum, target, ...rest } = data;
   return await prisma.manajemen_cpl.update({
      where: { id_manajemen_capaian, id },
      data: {
         ...rest,
         target: target ?? 0,
         kategori_cpl: { connect: { id: id_kategori_cpl } },
         manajemen_capaian: { connect: { id: dataIdManajemenCapaian ?? id_manajemen_capaian } },
         tahun_kurikulum: { connect: { id: id_tahun_kurikulum } },
      },
   });
};

export const deleteManajemenCPLRepository = async (prisma: any, id: string) => {
   return await prisma.manajemen_cpl.delete({
      where: { id },
   });
};

export const getDetailManajemenCPLRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.manajemen_cpl.findUnique({
      where: {
         id,
      },
      select: {
         id: true,
         id_manajemen_capaian: true,
         kode: true,
         deskripsi: true,
         deskripsi_en: true,
         target: true,
         id_kategori_cpl: true,
         id_tahun_kurikulum: true,
      },
   });
};

type ManajemenPLByCapaian = { id: string; id_manajemen_capaian: string };

export const getAllManajemenPLByManajemenCapaianRepository = async (
   prisma: PrismaClient,
   id_manajemen_capaian: string,
): Promise<ManajemenPLByCapaian[]> => {
   return prisma.manajemen_pl.findMany({
      where: { id_manajemen_capaian },
      select: {
         id: true,
         id_manajemen_capaian: true,
      },
   });
};

const getAllManajemenCPLByManajemenCapaianRepository = async (prisma: any, id_manajemen_capaian: string) => {
   return await prisma.manajemen_cpl.findMany({
      where: { id_manajemen_capaian },
      select: {
         id: true,
         kode: true,
      },
   });
};

const getDetailManajemenCapaianRepository = async (prisma: any, id: string) => {
   return await prisma.manajemen_capaian.findUnique({
      where: { id },
      select: {
         id: true,
         id_tahun_kurikulum: true,
         id_program_studi: true,
      },
   });
};

const getAllMatakuliahKurikulumRepository = async (prisma: any, id_tahun_kurikulum: string, id_program_studi: string) => {
   return await prisma.matakuliah_kurikulum.findMany({
      orderBy: { semester: "asc" },
      where: {
         kurikulum_prodi: {
            id_tahun_kurikulum: id_tahun_kurikulum,
         },
         id_program_studi: id_program_studi,
      },
      select: {
         matakuliah: {
            select: {
               id: true,
            },
         },
      },
   });
};

type DaftarManajemenCPL = { id: string; kode: string; deskripsi: string };

export const getDaftarManajemenCPLRepository = async (
   prisma: PrismaClient,
   id_manajemen_capaian: string,
): Promise<DaftarManajemenCPL[]> => {
   return prisma.manajemen_cpl.findMany({
      orderBy: { kode: "asc" },
      where: { id_manajemen_capaian },
      select: {
         id: true,
         kode: true,
         deskripsi: true,
      },
   });
};

export const getAllPemetaanPL_CPLRepository = async (prisma: PrismaClient, id_manajemen_capaian: string, id_tahun_kurikulum: string) => {
   const queries = {
      manajemen_pl: prisma.manajemen_pl.findMany({
         orderBy: {
            kode: "asc",
         },
         where: {
            id_manajemen_capaian,
            id_tahun_kurikulum,
         },
         select: {
            id: true,
            kode: true,
            profil_lulusan: true,
         },
      }),
      manajemen_cpl: prisma.manajemen_cpl.findMany({
         orderBy: {
            kode: "asc",
         },
         where: {
            id_manajemen_capaian,
            id_tahun_kurikulum,
         },
         select: {
            id: true,
            kode: true,
            deskripsi: true,
         },
      }),
      pemetaan_pl_cpl: prisma.pemetaan_pl_cpl.findMany({
         where: {
            id_manajemen_capaian,
            id_tahun_kurikulum,
         },
         select: {
            id: true,
            id_manajemen_capaian: true,
            id_manajemen_pl: true,
            id_manajemen_cpl: true,
            nilai: true,
            id_tahun_kurikulum: true,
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

export const syncPemetaanPLCPLRepository = async (prisma: PrismaClient, payload: any[]) => {
   // Gunakan transaction agar jika satu gagal, semua rollback (lebih aman)
   return await prisma.$transaction(
      payload.map((item) =>
         prisma.pemetaan_pl_cpl.upsert({
            where: {
               // Sesuaikan dengan nama composite unique di schema.prisma Anda
               // Jika Anda tidak mendefinisikan nama custom, Prisma menggunakan pola ini:
               id_manajemen_capaian_id_manajemen_pl_id_manajemen_cpl: {
                  id_manajemen_capaian: item.id_manajemen_capaian,
                  id_manajemen_pl: item.id_manajemen_pl,
                  id_manajemen_cpl: item.id_manajemen_cpl,
               },
            },
            create: {
               ...item,
               create_at: DateHelper.now(),
            },
            update: {
               nilai: item.nilai,
               id_tahun_kurikulum: item.id_tahun_kurikulum,
               user_modified: item.user_modified,
               update_at: DateHelper.now(),
            },
         }),
      ),
   );
};

export const getAllPemetaanCPL_MKRepository = async (
   prisma: PrismaClient,
   id_tahun_kurikulum: string,
   id_program_studi: string,
   id_manajemen_capaian: string,
) => {
   const queries = {
      matakuliah_kurikulum: prisma.matakuliah_kurikulum.findMany({
         where: {
            id_program_studi,
            matakuliah: {
               id_program_studi,
            },
            kurikulum_prodi: {
               id_tahun_kurikulum,
            },
         },
         select: {
            id: true,
            semester: true,
            id_matakuliah: true,
            matakuliah: {
               select: {
                  kode: true,
                  nama: true,
                  sks: true,
               },
            },
         },
         orderBy: {
            semester: "asc",
         },
      }),
      manajemen_cpl: prisma.manajemen_cpl.findMany({
         where: {
            id_tahun_kurikulum,
            manajemen_capaian: {
               id_program_studi,
               id_tahun_kurikulum,
            },
         },
         select: {
            id: true,
            kode: true,
            deskripsi: true,
         },
         orderBy: {
            kode: "asc",
         },
      }),
      pemetaan_cpl_mk: prisma.pemetaan_cpl_mk.findMany({
         where: {
            id_manajemen_capaian,
            id_tahun_kurikulum,
         },
         select: {
            id_manajemen_capaian: true,
            id_matakuliah: true,
            id_manajemen_cpl: true,
            id_tahun_kurikulum: true,
            is_digunakan: true,
         },
         orderBy: {
            manajemen_cpl: {
               kode: "asc",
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

export const syncPemetaanCPL_MKRepository = async (prisma: PrismaClient, payload: PemetaanCplMkPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.pemetaan_cpl_mk.upsert({
            where: {
               id_manajemen_capaian_id_matakuliah_id_manajemen_cpl: {
                  id_manajemen_capaian: item.id_manajemen_capaian,
                  id_matakuliah: item.id_matakuliah,
                  id_manajemen_cpl: item.id_manajemen_cpl,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};
