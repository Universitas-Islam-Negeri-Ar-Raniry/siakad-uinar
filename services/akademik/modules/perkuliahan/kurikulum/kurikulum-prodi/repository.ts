import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { JenisKurikulum } from "../../../../../types/jenis_kurikulum";
import { KonsentrasiMatakuliahPayload } from "../../../../../types/konsentrasi_matakuliah";
import { KurikulumProdiPayload } from "../../../../../types/kurikulum_prodi";
import { MatakuliahKurikulumPayload } from "../../../../../types/matakuliah_kurikulum";
import { MatakuliahPrasyaratPayload } from "../../../../../types/matakuliah_prasyarat";
import { ParentPrasyaratPayload } from "../../../../../types/parent_prasyarat";
import { PredikatKelulusanPayload } from "../../../../../types/predikat_kelulusan";
import { SkalaNilaiKurikulumPayload } from "../../../../../types/skala_nilai_kurikulum";

export const getAllRepository = async (
   prisma: PrismaClient,
   take: number,
   skip: number,
   filter: {
      search: string;
      id_tahun_kurikulum: string;
      id_program_studi: string;
      jenis: JenisKurikulum;
   },
) => {
   const [data, total] = await Promise.all([
      prisma.kurikulum_prodi.findMany({
         take,
         skip,
         orderBy: [
            {
               tahun_kurikulum: {
                  tahun: "desc",
               },
            },
            {
               program_studi: {
                  tingkat_pend: {
                     jenjang: "asc",
                  },
               },
            },
            {
               program_studi: {
                  nama: "asc",
               },
            },
         ],
         where: {
            ...(filter.search && {
               OR: [
                  {
                     program_studi: {
                        kode: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
                  {
                     program_studi: {
                        nama: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
               ],
            }),
            ...(filter.id_tahun_kurikulum && {
               id_tahun_kurikulum: filter.id_tahun_kurikulum,
            }),
            ...(filter.id_program_studi && {
               id_program_studi: filter.id_program_studi,
            }),
            ...(filter.jenis && {
               jenis: filter.jenis,
            }),
         },
         select: {
            id: true,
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
               },
            },
            matakuliah_kurikulum: {
               select: {
                  status: true,
                  matakuliah: {
                     select: {
                        sks: true,
                     },
                  },
               },
            },
            jenis: true,
         },
      }),
      prisma.kurikulum_prodi.count({
         where: {
            ...(filter.search && {
               OR: [
                  {
                     program_studi: {
                        kode: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
                  {
                     program_studi: {
                        nama: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
               ],
            }),
            ...(filter.id_tahun_kurikulum && {
               id_tahun_kurikulum: filter.id_tahun_kurikulum,
            }),
            ...(filter.id_program_studi && {
               id_program_studi: filter.id_program_studi,
            }),
            ...(filter.jenis && {
               jenis: filter.jenis,
            }),
         },
      }),
   ]);

   return {
      data: data.map((item) => ({
         ...item,
         sks_wajib: item.matakuliah_kurikulum
            .filter((mk) => mk.status === "WAJIB")
            .reduce((total, mk) => total + Number(mk.matakuliah?.sks ?? 0), 0),

         sks_pilihan: item.matakuliah_kurikulum
            .filter((mk) => mk.status === "PILIHAN")
            .reduce((total, mk) => total + Number(mk.matakuliah?.sks ?? 0), 0),

         matakuliah_kurikulum: undefined,
      })),
      total,
   };
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kurikulum_prodi.findUnique({
      where: { id },
      select: {
         id: true,
         id_tahun_kurikulum: true,
         id_program_studi: true,
         jenis: true,
         program_studi: {
            select: {
               id: true,
               kode: true,
               nama: true,
               tingkat_pend: {
                  select: {
                     jenjang: true,
                     max_studi: true,
                  },
               },
            },
         },
         tahun_kurikulum: {
            select: {
               id: true,
               tahun: true,
               tanggal_awal: true,
               tanggal_akhir: true,
               periode: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
      },
   });
};

export const getOptionsMatakuliahKurikulumRepository = async (
   prisma: PrismaClient,
   id_program_studi: string,
   id_tahun_kurikulum: string,
) => {
   const queries = {
      skala_nilai: prisma.skala_nilai.findMany({ orderBy: { id: "asc" } }),
      matakuliah: prisma.matakuliah.findMany({
         orderBy: { nama: "asc" },
         where: {
            id_tahun_kurikulum,
            OR: [{ id_program_studi }, { merupakan_mku: "IYA" }],
         },
         select: {
            id: true,
            kode: true,
            nama: true,
            sks: true,
         },
      }),
      jenis_syarat_matkul_prasyarat: prisma.jenis_syarat_matkul_prasyarat.findMany({
         orderBy: { id: "asc" },
      }),
      konsentrasi_program_studi: prisma.konsentrasi_program_studi.findMany({
         orderBy: {
            kode: "asc",
         },
         where: { id_program_studi },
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

export const getAllMatakuliahKurikulumRepository = async (
   prisma: PrismaClient,
   filter: {
      id_kurikulum_prodi: string;
      id_program_studi: string;
   },
) => {
   const results = await prisma.matakuliah_kurikulum.findMany({
      orderBy: [
         {
            semester: "asc",
         },
         {
            matakuliah: {
               nama: "asc",
            },
         },
      ],
      where: {
         id_kurikulum_prodi: filter.id_kurikulum_prodi,
         id_program_studi: filter.id_program_studi,
      },
      select: {
         id_kurikulum_prodi: true,
         id: true,
         status: true,
         is_paket: true,
         semester: true,
         matakuliah: {
            select: {
               kode: true,
               nama: true,
               sks: true,
            },
         },
         skala_nilai: {
            select: {
               grade: true,
            },
         },
         parent_prasyarat: {
            select: {
               matakuliah_prasyarat: {
                  select: {
                     jenis_syarat_matkul_prasyarat: {
                        select: {
                           nama: true,
                        },
                     },
                     matakuliah_kurikulum: {
                        select: {
                           semester: true,
                           skala_nilai: {
                              select: {
                                 grade: true,
                              },
                           },
                           matakuliah: {
                              select: {
                                 kode: true,
                                 nama: true,
                                 sks: true,
                              },
                           },
                        },
                     },
                  },
               },
            },
         },
      },
   });

   return Object.values(
      results.reduce(
         (acc, item) => {
            if (!acc[Number(item.semester)]) {
               acc[Number(item.semester)] = {
                  semester: Number(item.semester),
                  items: [],
               };
            }

            acc[Number(item.semester)].items.push(item);

            return acc;
         },
         {} as Record<
            number,
            {
               semester: number;
               items: typeof results;
            }
         >,
      ),
   );
};

export const deleteMatakuliahKurikulumRepository = async (prisma: PrismaClient, id: string) => {
   const parent = await prisma.parent_prasyarat.findUnique({
      where: {
         id_matakuliah_kurikulum: id,
      },
      select: {
         id: true,
      },
   });

   return await prisma.$transaction(async (tx) => {
      await tx.matakuliah_prasyarat.deleteMany({
         where: {
            id_parent_prasyarat: parent?.id,
         },
      });

      await tx.parent_prasyarat.delete({
         where: {
            id_matakuliah_kurikulum: id,
         },
      });

      await tx.matakuliah_kurikulum.delete({
         where: { id },
      });
   });
};

export const createRepository = async (prisma: PrismaClient, data: KurikulumProdiPayload) => {
   return await prisma.kurikulum_prodi.create({
      data,
      select: {
         id: true,
      },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: KurikulumProdiPayload) => {
   return await prisma.kurikulum_prodi.update({
      where: { id },
      data: {
         jenis: payload.jenis,
         update_at: DateHelper.now(),
         user_modified: payload.user_modified,
      },
   });
};

export const updateSkalaNilaiRepository = async (prisma: any, payload: Array<SkalaNilaiKurikulumPayload & { id: string }>) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.skala_nilai_kurikulum.updateMany({
            where: {
               id: item.id,
            },
            data: {
               bobot: item.bobot,
               nilai_bawah: item.nilai_bawah,
               nilai_atas: item.nilai_atas,
               keterangan: item.keterangan,
               is_default: item.is_default,
               update_at: item.update_at,
               user_modified: item.user_modified,
            },
         }),
      ),
   );
};

export const getDetailMatakuliahKurikulumRepository = async (prisma: PrismaClient, id: string) => {
   const data = await prisma.matakuliah_kurikulum.findUnique({
      where: {
         id,
      },
      select: {
         id: true,
         id_matakuliah: true,
         semester: true,
         matakuliah: {
            select: {
               kode: true,
               nama: true,
               sks: true,
            },
         },
         skala_nilai: {
            select: {
               grade: true,
            },
         },
         is_paket: true,
         topik: true,
         kompetensi_dasar: true,
         id_program_studi: true,
         kurikulum_prodi: {
            select: {
               id_tahun_kurikulum: true,
               program_studi: {
                  select: {
                     tingkat_pend: {
                        select: {
                           max_studi: true,
                        },
                     },
                  },
               },
            },
         },
         genap_ganjil: true,
         nilai_min: true,
         status: true,
         id_kurikulum_prodi: true,
         parent_prasyarat: {
            select: {
               matakuliah_prasyarat: {
                  select: {
                     id: true,
                     id_parent_prasyarat: true,
                     id_matakuliah_kurikulum: true,
                     id_jenis_syarat_matkul_prasyarat: true,
                     matakuliah_kurikulum: {
                        select: {
                           semester: true,
                           matakuliah: {
                              select: {
                                 kode: true,
                                 nama: true,
                                 sks: true,
                              },
                           },
                           skala_nilai: {
                              select: {
                                 grade: true,
                              },
                           },
                        },
                     },
                     jenis_syarat_matkul_prasyarat: {
                        select: {
                           nama: true,
                        },
                     },
                  },
               },
            },
         },
         konsentrasi_matakuliah: {
            select: {
               id: true,
               konsentrasi_program_studi: {
                  select: {
                     id: true,
                     nama: true,
                  },
               },
            },
         },
      },
   });

   const matakuliah_kurikulum = await await prisma.matakuliah_kurikulum.findMany({
      orderBy: [
         {
            semester: "asc",
         },
         {
            matakuliah: {
               nama: "asc",
            },
         },
      ],
      where: {
         id_kurikulum_prodi: data?.id_kurikulum_prodi,
         id_program_studi: data?.id_program_studi,
         semester: {
            lt: Number(data?.semester),
         },
      },
      select: {
         id: true,
         semester: true,
         matakuliah: {
            select: {
               kode: true,
               nama: true,
               sks: true,
            },
         },
         skala_nilai: {
            select: {
               grade: true,
            },
         },
      },
   });

   return { ...data, matakuliah_kurikulum };
};

export const kurikulumProdiUnique = async (prisma: PrismaClient, id_tahun_kurikulum: string, id_program_studi: string) => {
   return await prisma.kurikulum_prodi.count({
      where: { id_tahun_kurikulum, id_program_studi },
   });
};

export const uniqueMatakuliahKurikulum = async (
   prisma: PrismaClient,
   id_program_studi: string,
   id_matakuliah: string,
   id_kurikulum_prodi: string,
) => {
   return await prisma.matakuliah_kurikulum.count({
      where: { id_program_studi, id_matakuliah, id_kurikulum_prodi },
   });
};

export const createMatakuliahKurikulumRepository = async (prisma: PrismaClient, payload: MatakuliahKurikulumPayload) => {
   return await prisma.matakuliah_kurikulum.create({
      data: payload,
   });
};

export const deleteMatakuliahPrasyaratKurikulumRepository = async (
   prisma: PrismaClient,
   id_parent_prasyarat: string,
   id_matakuliah_kurikulum: string[],
) => {
   return await prisma.matakuliah_prasyarat.deleteMany({
      where: {
         id_parent_prasyarat,
         id_matakuliah_kurikulum: {
            in: id_matakuliah_kurikulum,
         },
      },
   });
};

export const deleteMatakuliahKonsentrasiKurikulumRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.konsentrasi_matakuliah.delete({
      where: { id },
   });
};

export const getReferensiSkalaNilai = async (prisma: PrismaClient) => {
   return await prisma.skala_nilai.findMany({
      orderBy: { id: "asc" },
      select: {
         id: true,
         bobot: true,
         nilai_bawah: true,
         nilai_atas: true,
         keterangan: true,
         grade: true,
      },
   });
};

export const getSkalaNilaiRepository = async (prisma: PrismaClient, id_kurikulum_prodi: string) => {
   return await prisma.skala_nilai_kurikulum.findMany({
      orderBy: {
         id_skala_nilai: "asc",
      },
      where: {
         id_kurikulum_prodi,
      },
      select: {
         id: true,
         id_skala_nilai: true,
         id_tahun_kurikulum: true,
         id_kurikulum_prodi: true,
         bobot: true,
         nilai_bawah: true,
         nilai_atas: true,
         keterangan: true,
         skala_nilai: {
            select: {
               grade: true,
            },
         },
         is_default: true,
      },
   });
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      tahun_kurikulum: prisma.tahun_kurikulum.findMany({
         select: {
            id: true,
            tahun: true,
         },
         orderBy: {
            tahun: "desc",
         },
      }),
      program_studi: prisma.program_studi.findMany({
         select: {
            id: true,
            nama: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
         },
         orderBy: [
            { nama: "asc" },
            {
               tingkat_pend: {
                  jenjang: "asc",
               },
            },
         ],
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

export const getDaftarProgramStudiRepository = async (prisma: PrismaClient, kode_prodi: string[]) => {
   return await prisma.program_studi.findMany({
      where: {
         kode: {
            in: kode_prodi,
         },
      },
      select: {
         id: true,
         kode: true,
         kurikulum_prodi: {
            select: {
               id: true,
               id_tahun_kurikulum: true,
               tahun_kurikulum: {
                  select: {
                     tahun: true,
                  },
               },
            },
         },
      },
   });
};

export const getDaftarMatakuliahRepository = async (prisma: PrismaClient, kode: string[]) => {
   return await prisma.matakuliah.findMany({
      where: {
         kode: {
            in: kode,
         },
      },
      select: {
         id: true,
         kode: true,
      },
   });
};

export const handleDownloadKurikulumProdiRepository = async (prisma: PrismaClient, payload: MatakuliahKurikulumPayload[]) => {
   return await prisma.matakuliah_kurikulum.createMany({
      data: payload,
      skipDuplicates: true,
   });
};

export const updateMatakuliahKurikulumDetailRespository = async (prisma: PrismaClient, id: string, payload: MatakuliahKurikulumPayload) => {
   return await prisma.matakuliah_kurikulum.update({
      where: {
         id,
      },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const submitParentPrasyaratRepository = async (prisma: PrismaClient, payload: ParentPrasyaratPayload) => {
   return await prisma.parent_prasyarat.upsert({
      where: {
         id_matakuliah_kurikulum: payload.id_matakuliah_kurikulum,
      },
      create: {
         id_matakuliah_kurikulum: payload.id_matakuliah_kurikulum,
      },
      update: {
         id_matakuliah_kurikulum: payload.id_matakuliah_kurikulum,
      },
      select: {
         id: true,
      },
   });
};

export const submitMatakuliahKurikulumPrasyaratRepository = async (prisma: PrismaClient, payload: MatakuliahPrasyaratPayload[]) => {
   return await prisma.$transaction(async (tx) => {
      await Promise.all(
         payload.map((item) =>
            tx.matakuliah_prasyarat.upsert({
               where: {
                  id_parent_prasyarat_id_matakuliah_kurikulum: {
                     id_parent_prasyarat: item.id_parent_prasyarat,
                     id_matakuliah_kurikulum: item.id_matakuliah_kurikulum,
                  },
               },
               create: { ...item, create_at: DateHelper.now() },
               update: { ...item, update_at: DateHelper.now() },
            }),
         ),
      );
   });
};

export const syncKonsentrasiMatakuliahRepository = async (prisma: PrismaClient, payload: KonsentrasiMatakuliahPayload[]) => {
   return await prisma.konsentrasi_matakuliah.createMany({
      data: payload,
      skipDuplicates: true,
   });
};

export const deleteKonsentrasiMatakuliahRepository = async (
   prisma: PrismaClient,
   id_matakuliah_kurikulum: string,
   id_konsentrasi_program_studi: string[],
) => {
   return await prisma.konsentrasi_matakuliah.deleteMany({
      where: {
         id_matakuliah_kurikulum,
         id_konsentrasi_program_studi: {
            in: id_konsentrasi_program_studi,
         },
      },
   });
};

export const checkExistSkalaNilaiRepository = async (prisma: PrismaClient, id_kurikulum_prodi: string) => {
   return await prisma.skala_nilai_kurikulum.count({
      where: { id_kurikulum_prodi },
   });
};

export const generateSkalaNilaiKurikulumRepository = async (prisma: PrismaClient, payload: SkalaNilaiKurikulumPayload[]) => {
   return await prisma.skala_nilai_kurikulum.createManyAndReturn({
      data: payload,
      skipDuplicates: true,
      select: {
         id: true,
         id_skala_nilai: true,
         id_tahun_kurikulum: true,
         id_kurikulum_prodi: true,
         bobot: true,
         nilai_bawah: true,
         nilai_atas: true,
         keterangan: true,
         skala_nilai: {
            select: {
               grade: true,
            },
         },
         is_default: true,
      },
   });
};

export const updateSkalaNilaiKurikulumRepository = async (prisma: PrismaClient, id: string, payload: SkalaNilaiKurikulumPayload) => {
   return await prisma.skala_nilai_kurikulum.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const getDaftarPredikatKelulusanRepository = async (prisma: PrismaClient, id_kurikulum_prodi: string) => {
   return await prisma.predikat_kelulusan.findMany({
      where: {
         id_kurikulum_prodi,
      },
      select: {
         id_kurikulum_prodi: true,
         kode: true,
         nama_id: true,
         nama_en: true,
         ipk_minimal: true,
         ipk_maksimal: true,
         masa_studi: true,
      },
   });
};

export const upsertPredikatKelulusanRepository = async (
   prisma: PrismaClient,
   id_kurikulum_prodi: string,
   payload: PredikatKelulusanPayload[],
) => {
   return await prisma.$transaction(async (tx) => {
      await tx.predikat_kelulusan.deleteMany({
         where: { id_kurikulum_prodi: id_kurikulum_prodi },
      });

      await Promise.all(
         payload.map((item) =>
            tx.predikat_kelulusan.upsert({
               where: {
                  id_kurikulum_prodi_kode: {
                     id_kurikulum_prodi: item.id_kurikulum_prodi,
                     kode: item.kode,
                  },
               },
               create: { ...item, create_at: DateHelper.now() },
               update: { ...item, update_at: DateHelper.now() },
            }),
         ),
      );
   });
};
