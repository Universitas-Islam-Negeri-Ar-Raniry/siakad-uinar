import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { KoordinatorMatakuliahPayload } from "../../../../../types/koordinator_matakuliah";
import { MappingCpmkPembelajaranPayload } from "../../../../../types/mapping_cpmk_pembelajaran";
import { MatakuliahPayload } from "../../../../../types/matakuliah";
import { MatakuliahRpsPayload } from "../../../../../types/matakuliah_rps";
import { PemetaanCplMkPayload } from "../../../../../types/pemetaan_cpl_mk";
import { PemetaanCpmkPayload } from "../../../../../types/pemetaan_cpmk";
import { PemetaanCpmkCplPayload } from "../../../../../types/pemetaan_cpmk_cpl";
import { PengembangRpsPayload } from "../../../../../types/pengembang_rps";
import { RencanaEvaluasiPayload } from "../../../../../types/rencana_evaluasi";
import { RencanaEvaluasiCpmkPayload } from "../../../../../types/rencana_evaluasi_cpmk";
import { RencanaPembelajaranPayload } from "../../../../../types/rencana_pembelajaran";

export const getAllRepository = async (
   prisma: PrismaClient,
   take: number,
   skip: number,
   search: string,
   id_tahun_kurikulum: string,
   id_program_studi: string,
) => {
   const [data, total] = await Promise.all([
      prisma.matakuliah.findMany({
         take,
         skip,
         orderBy: {
            id: "desc",
         },
         where: {
            ...(id_tahun_kurikulum && {
               id_tahun_kurikulum,
            }),
            ...(id_program_studi && {
               id_program_studi,
            }),
            ...(search?.trim() && {
               OR: [
                  {
                     kode: {
                        contains: search.trim(),
                        mode: "insensitive",
                     },
                  },
                  {
                     nama: {
                        contains: search.trim(),
                        mode: "insensitive",
                     },
                  },
               ],
            }),
         },
         select: {
            id: true,
            tahun_kurikulum: {
               select: {
                  tahun: true,
               },
            },
            kode: true,
            nama: true,
            sks: true,
            kelompok_matakuliah: {
               select: {
                  nama: true,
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
            mapping_jenis_matakuliah: {
               select: {
                  nama: true,
                  jenis_matakuliah: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
            _count: {
               select: {
                  matakuliah_rps: true,
                  pemetaan_cpl_mk: {
                     where: {
                        is_digunakan: "IYA",
                     },
                  },
               },
            },
         },
      }),
      prisma.matakuliah.count({
         where: {
            ...(id_tahun_kurikulum && {
               id_tahun_kurikulum,
            }),
            ...(id_program_studi && {
               id_program_studi,
            }),
            ...(search?.trim() && {
               OR: [
                  {
                     kode: {
                        contains: search.trim(),
                        mode: "insensitive",
                     },
                  },
                  {
                     nama: {
                        contains: search.trim(),
                        mode: "insensitive",
                     },
                  },
               ],
            }),
         },
      }),
   ]);

   return { data, total };
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.matakuliah.findUnique({
      where: { id },
      select: {
         id: true,
         kode: true,
         nama: true,
         id_kelompok_matakuliah: true,
         sks_tatap_muka: true,
         sks_praktek: true,
         sks_praktek_lapangan: true,
         sks_simulasi: true,
         metode_kuliah: true,
         ada_sap: true,
         ada_silabus: true,
         ada_bahan_ajar: true,
         ada_acara_praktek: true,
         ada_diktat: true,
         tanggal_mulai_efektif: true,
         tanggal_akhir_efektif: true,
         id_tahun_kurikulum: true,
         sks: true,
         nama_en: true,
         id_program_studi: true,
         merupakan_mku: true,
         id_mapping_jenis_matakuliah: true,
         koordinator_matakuliah: {
            select: {
               koordinator: true,
               nama_koordinator: true,
            },
         },
         pengembang_rps: {
            select: {
               pengembang: true,
               nama_pengembang: true,
            },
         },
         tahun_kurikulum: {
            select: {
               tahun: true,
            },
         },
         mapping_jenis_matakuliah: {
            select: {
               nama: true,
               jenis_matakuliah: {
                  select: {
                     nama: true,
                  },
               },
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
         kelompok_matakuliah: {
            select: {
               nama: true,
            },
         },
      },
   });
};

export const createRepository = async (prisma: PrismaClient, data: MatakuliahPayload) => {
   return await prisma.matakuliah.create({
      data,
      select: {
         id: true,
      },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, data: MatakuliahPayload) => {
   return await prisma.matakuliah.update({
      where: { id },
      data,
   });
};

export const syncPengembangRPSRepository = async (prisma: PrismaClient, id_matakuliah: string, payload: Array<PengembangRpsPayload>) => {
   const existing = await prisma.pengembang_rps.findMany({
      where: { id_matakuliah },
      select: {
         pengembang: true,
      },
   });

   const existingIds = existing.map((x) => String(x.pengembang));
   const payloadIds = payload.map((x) => String(x.pengembang));

   const toDelete = existingIds.filter((id: string) => !payloadIds.includes(id));

   if (toDelete.length > 0) {
      await prisma.pengembang_rps.deleteMany({
         where: {
            id_matakuliah,
            pengembang: {
               in: toDelete,
            },
         },
      });
   }

   const toInsert = payload.filter((item) => item.pengembang != null && !existingIds.includes(item.pengembang));

   if (toInsert.length > 0) {
      await prisma.pengembang_rps.createMany({
         data: toInsert.map((item) => ({
            id_matakuliah,
            pengembang: item.pengembang,
            nama_pengembang: item.nama_pengembang,
            create_at: new Date(),
            user_modified: item.user_modified,
         })),
         skipDuplicates: true,
      });
   }
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await Promise.all([
      prisma.pengembang_rps.deleteMany({
         where: { id_matakuliah: id },
      }),
      prisma.koordinator_matakuliah.delete({
         where: { id_matakuliah: id },
      }),
      prisma.matakuliah.delete({ where: { id } }),
   ]);
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      tahun_kurikulum: prisma.tahun_kurikulum.findMany({
         orderBy: {
            tahun: "desc",
         },
         select: {
            id: true,
            tahun: true,
         },
      }),
      mapping_jenis_matakuliah: prisma.mapping_jenis_matakuliah.findMany({
         select: {
            id: true,
            nama: true,
            jenis_matakuliah: {
               select: {
                  nama: true,
               },
            },
         },
      }),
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
      kelompok_matakuliah: prisma.kelompok_matakuliah.findMany({
         orderBy: {
            id: "asc",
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

export const getPemetaanCPLRepository = async (prisma: PrismaClient, filter: { id_matakuliah: string; id_tahun_kurikulum: string }) => {
   return await prisma.pemetaan_cpl_mk.findMany({
      where: {
         id_matakuliah: filter.id_matakuliah,
         id_tahun_kurikulum: filter.id_tahun_kurikulum,
      },
      select: {
         id: true,
         id_manajemen_capaian: true,
         id_matakuliah: true,
         id_manajemen_cpl: true,
         is_digunakan: true,
         id_tahun_kurikulum: true,
         manajemen_cpl: {
            select: {
               kode: true,
               deskripsi: true,
               deskripsi_en: true,
               kategori_cpl: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
      },
      orderBy: {
         manajemen_cpl: {
            kode: "asc",
         },
      },
   });
};

export const getDaftarRPSRepository = async (
   prisma: PrismaClient,
   filter: {
      id_matakuliah: string;
      id_tahun_kurikulum: string;
      id_periode: number;
   },
) => {
   return await prisma.matakuliah_rps.findUnique({
      where: {
         id_tahun_kurikulum_id_matakuliah_id_periode: {
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            id_matakuliah: filter.id_matakuliah,
            id_periode: filter.id_periode,
         },
      },
      select: {
         id: true,
         tanggal_penyusunan: true,
         deskripsi: true,
         deskripsi_en: true,
         tujuan: true,
         materi: true,
         pustaka_utama: true,
         pustaka_pendukung: true,
         media_perangkat_lunak: true,
         media_perangkat_keras: true,
         dokumen: true,
      },
   });
};

export const updateRPSRepository = async (prisma: PrismaClient, payload: MatakuliahRpsPayload) => {
   return await prisma.matakuliah_rps.upsert({
      where: {
         id_tahun_kurikulum_id_matakuliah_id_periode: {
            id_tahun_kurikulum: payload.id_tahun_kurikulum,
            id_matakuliah: payload.id_matakuliah,
            id_periode: payload.id_periode,
         },
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const getRencanaPembelajaranRepository = async (
   prisma: PrismaClient,
   filter: { id_tahun_kurikulum: string; id_matakuliah: string; id_program_studi: string; id_periode: number },
) => {
   return await prisma.rencana_pembelajaran.findMany({
      where: {
         id_matakuliah: filter.id_matakuliah,
         id_tahun_kurikulum: filter.id_tahun_kurikulum,
         id_program_studi: filter.id_program_studi,
         id_periode: filter.id_periode,
      },
      select: {
         id: true,
         id_tahun_kurikulum: true,
         id_matakuliah: true,
         id_program_studi: true,
         sesi: true,
         id_jenis_pertemuan: true,
         materi: true,
         materi_en: true,
         indikator_penilaian: true,
         kriteria_penilaian: true,
         metode_pembelajaran_luring: true,
         metode_pembelajaran_daring: true,
         bobot_penilaian: true,
         mapping_cpmk_pembelajaran: {
            select: {
               pemetaan_cpmk: {
                  select: {
                     id: true,
                     kode: true,
                     deskripsi: true,
                  },
               },
            },
            orderBy: {
               pemetaan_cpmk: {
                  kode: "asc",
               },
            },
         },
         id_periode: true,
      },
      orderBy: {
         sesi: "asc",
      },
   });
   /* const [rencana_pembelajaran, total] = await Promise.all([
      prisma.rencana_pembelajaran.findMany({
         where: { id_tahun_kurikulum, id_matakuliah, id_program_studi },
         select: {
            id: true,
            sesi: true,
            materi: true,
            materi_en: true,
            indikator_penilaian: true,
            kriteria_penilaian: true,
            metode_pembelajaran_luring: true,
            metode_pembelajaran_daring: true,
            bobot_penilaian: true,
            jenis_pertemuan: {
               select: {
                  nama: true,
               },
            },
            mapping_cpmk_pembelajaran: {
               select: {
                  pemetaan_cpmk: {
                     select: {
                        kode: true,
                        deskripsi: true,
                     },
                  },
               },
            },
         },
      }),
      prisma.rencana_pembelajaran.count({
         where: { id_tahun_kurikulum, id_matakuliah, id_program_studi },
      }),
   ]);

   return { rencana_pembelajaran, total }; */
};

export const getOptionsRencanaPembelajaranRepository = async (
   prisma: PrismaClient,
   filter: { id_matakuliah: string; id_tahun_kurikulum: string; id_program_studi: string },
) => {
   const [jenis_pertemuan, pemetaan_cpmk, sesi] = await Promise.all([
      prisma.jenis_pertemuan.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
      prisma.pemetaan_cpmk.findMany({
         orderBy: { kode: "asc" },
         where: {
            id_matakuliah: filter.id_matakuliah,
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            id_program_studi: filter.id_program_studi,
         },
         select: {
            id: true,
            kode: true,
            deskripsi: true,
         },
      }),
      prisma.rencana_pembelajaran.count({
         where: {
            id_matakuliah: filter.id_matakuliah,
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            id_program_studi: filter.id_program_studi,
         },
      }),
   ]);

   return { jenis_pertemuan, pemetaan_cpmk, sesi };
};

export const getOptionsPemetaanCPMKRepository = async (
   prisma: PrismaClient,
   filter: { id_matakuliah: string; id_tahun_kurikulum: string },
) => {
   const queries = {
      manajemen_cpl: prisma.manajemen_cpl.findMany({
         where: {
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            pemetaan_cpl_mk: {
               some: {
                  id_matakuliah: filter.id_matakuliah,
                  id_tahun_kurikulum: filter.id_tahun_kurikulum,
                  is_digunakan: "IYA",
               },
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
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const constraitRencanaPembelajaranRepository = async (
   prisma: PrismaClient,
   id_tahun_kurikulum: string,
   id_matakuliah: string,
   id_program_studi: string,
   sesi: number,
) => {
   return await prisma.rencana_pembelajaran.count({
      where: { id_tahun_kurikulum, id_matakuliah, id_program_studi, sesi },
   });
};

export const constraitRencanaPembelajaranUpdateRepository = async (
   prisma: PrismaClient,
   id_tahun_kurikulum: string,
   id_matakuliah: string,
   id_program_studi: string,
   sesi: number,
   id: string,
) => {
   return await prisma.rencana_pembelajaran.count({
      where: { id_tahun_kurikulum, id_matakuliah, id_program_studi, sesi, id: { not: id } },
   });
};

export const createRencanaPembelajaranRepository = async (prisma: any, data: RencanaPembelajaranPayload) => {
   return await prisma.rencana_pembelajaran.create({ data, select: { id: true } });
};

export const updateRencanaPembelajaranRepository = async (prisma: any, id: string, data: RencanaPembelajaranPayload) => {
   return await prisma.rencana_pembelajaran.update({ data, where: { id } });
};

export const deleteMappingRencanaPembelajaranRepository = async (prisma: any, id_rencana_pembelajaran: string) => {
   return await prisma.mapping_cpmk_pembelajaran.deleteMany({
      where: { id_rencana_pembelajaran },
   });
};

export const deleteRencanaPembelajaranRepository = async (prisma: any, id_rencana_pembelajaran: string) => {
   return await prisma.rencana_pembelajaran.delete({
      where: { id: id_rencana_pembelajaran },
   });
};

export const getDetailRencanaPembelajaranRepository = async (prisma: any, id_rencana_pembelajaran: string) => {
   return await prisma.rencana_pembelajaran.findUnique({
      where: { id: id_rencana_pembelajaran },
      select: {
         id: true,
         id_tahun_kurikulum: true,
         id_matakuliah: true,
         id_program_studi: true,
         sesi: true,
         id_jenis_pertemuan: true,
         jenis_pertemuan: {
            select: {
               nama: true,
            },
         },
         materi: true,
         materi_en: true,
         indikator_penilaian: true,
         kriteria_penilaian: true,
         metode_pembelajaran_luring: true,
         metode_pembelajaran_daring: true,
         bobot_penilaian: true,
         mapping_cpmk_pembelajaran: {
            select: {
               pemetaan_cpmk: {
                  select: {
                     id: true,
                     kode: true,
                     deskripsi: true,
                  },
               },
            },
         },
         id_periode: true,
      },
   });
};

export const getOptionsRencanaEvaluasiRepository = async (prisma: PrismaClient) => {
   const queries = {
      unsur_nilai: prisma.unsur_nilai.findMany({
         orderBy: [{ nama: "asc" }, { metode_evaluasi: { nama: "asc" } }],
         select: {
            id: true,
            nama: true,
            metode_evaluasi: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      syarat_lulus_evaluasi: prisma.syarat_lulus_evaluasi.findMany({
         orderBy: { id: "asc" },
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

export const getRencanaEvaluasiRepository = async (
   prisma: PrismaClient,
   filter: { id_matakuliah: string; id_tahun_kurikulum: string; id_program_studi: string; id_periode: number },
) => {
   const queries = {
      rencana_evaluasi: prisma.rencana_evaluasi.findMany({
         where: {
            id_matakuliah: filter.id_matakuliah,
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            id_program_studi: filter.id_program_studi,
            id_periode: filter.id_periode,
         },
         select: {
            id: true,
            id_matakuliah: true,
            id_tahun_kurikulum: true,
            id_program_studi: true,
            id_unsur_nilai: true,
            bobot: true,
            id_syarat_lulus_evaluasi: true,
            id_periode: true,
            unsur_nilai: {
               select: {
                  nama: true,
                  metode_evaluasi: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
            rencana_evaluasi_cpmk: {
               select: {
                  id_rencana_evaluasi: true,
                  id_pemetaan_cpmk: true,
                  nilai: true,
               },
            },
            syarat_lulus_evaluasi: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      pemetaan_cpmk: prisma.pemetaan_cpmk.findMany({
         orderBy: { kode: "asc" },
         where: {
            id_matakuliah: filter.id_matakuliah,
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            id_program_studi: filter.id_program_studi,
         },
         select: {
            id: true,
            kode: true,
            deskripsi: true,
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

export const matakuliahUnique = async (prisma: PrismaClient, kode: string) => {
   return await prisma.matakuliah.count({
      where: {
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const matakuliahUniqueUpdate = async (prisma: PrismaClient, kode: string, id: string) => {
   return await prisma.matakuliah.count({
      where: {
         id: { not: id },
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const syncKoordinatorMatakuliahRepository = async (prisma: PrismaClient, payload: KoordinatorMatakuliahPayload) => {
   return await prisma.koordinator_matakuliah.upsert({
      where: { id_matakuliah: payload.id_matakuliah },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const syncPemetaanCPLRepository = async (prisma: PrismaClient, payload: PemetaanCplMkPayload[]) => {
   return await prisma.$transaction(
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

export const getPemetaanCPMKRepository = async (
   prisma: PrismaClient,
   filter: { id_matakuliah: string; id_tahun_kurikulum: string; id_program_studi: string },
) => {
   const queries = {
      pemetaan_cpmk: prisma.pemetaan_cpmk.findMany({
         where: {
            id_matakuliah: filter.id_matakuliah,
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            id_program_studi: filter.id_program_studi,
         },
         orderBy: { kode: "asc" },
         select: {
            id: true,
            id_matakuliah: true,
            id_tahun_kurikulum: true,
            id_program_studi: true,
            kode: true,
            deskripsi: true,
            deskripsi_en: true,
            target: true,
            bobot: true,
            pemetaan_cpmk_cpl: {
               select: {
                  id: true,
                  id_pemetaan_cpmk: true,
                  id_manajemen_cpl: true,
                  nilai: true,
               },
            },
         },
      }),
      manajemen_cpl: prisma.manajemen_cpl.findMany({
         where: {
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            pemetaan_cpl_mk: {
               some: {
                  id_matakuliah: filter.id_matakuliah,
                  id_tahun_kurikulum: filter.id_tahun_kurikulum,
                  is_digunakan: "IYA",
               },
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
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const deleteSyncMappingCPMKPembelajaranRepository = async (prisma: PrismaClient, id_rencana_pembelajaran: string) => {
   return await prisma.mapping_cpmk_pembelajaran.deleteMany({
      where: { id_rencana_pembelajaran },
   });
};

export const syncMappingCPMKPembelajaranRepository = async (prisma: PrismaClient, payload: MappingCpmkPembelajaranPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.mapping_cpmk_pembelajaran.upsert({
            where: {
               id_rencana_pembelajaran_id_pemetaan_cpmk: {
                  id_rencana_pembelajaran: item.id_rencana_pembelajaran,
                  id_pemetaan_cpmk: item.id_pemetaan_cpmk,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const deleteRencanaEvaluasiRepository = async (prisma: PrismaClient, id: string) => {
   return await Promise.all([
      prisma.rencana_evaluasi_cpmk.deleteMany({
         where: { id_rencana_evaluasi: id },
      }),
      prisma.rencana_evaluasi.delete({
         where: { id },
      }),
   ]);
};

export const syncPemetaanCPMK_MKRepository = async (
   prisma: PrismaClient,
   payload: Array<
      PemetaanCpmkPayload & {
         pemetaan_cpmk_cpl: PemetaanCpmkCplPayload[];
      }
   >,
) => {
   return await prisma.$transaction(async (tx) => {
      for (const item of payload) {
         const { pemetaan_cpmk_cpl, ...pemetaanCpmkData } = item;

         const pemetaanCPMK = await tx.pemetaan_cpmk.upsert({
            where: {
               id_matakuliah_id_tahun_kurikulum_id_program_studi_kode: {
                  id_matakuliah: item.id_matakuliah,
                  id_tahun_kurikulum: item.id_tahun_kurikulum,
                  id_program_studi: item.id_program_studi,
                  kode: item.kode.toUpperCase(),
               },
            },
            create: {
               ...pemetaanCpmkData,
               kode: item.kode.toUpperCase(),
               create_at: DateHelper.now(),
            },
            update: {
               ...pemetaanCpmkData,
               kode: item.kode.toUpperCase(),
               update_at: DateHelper.now(),
            },
            select: {
               id: true,
            },
         });

         for (const pcc of pemetaan_cpmk_cpl) {
            await tx.pemetaan_cpmk_cpl.upsert({
               where: {
                  id_pemetaan_cpmk_id_manajemen_cpl: {
                     id_pemetaan_cpmk: pemetaanCPMK.id,
                     id_manajemen_cpl: pcc.id_manajemen_cpl,
                  },
               },
               create: {
                  ...pcc,
                  id_pemetaan_cpmk: pemetaanCPMK.id,
                  create_at: DateHelper.now(),
               },
               update: {
                  ...pcc,
                  id_pemetaan_cpmk: pemetaanCPMK.id,
                  update_at: DateHelper.now(),
               },
            });
         }
      }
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

export const deletePemetaanCPMKRepository = async (prisma: PrismaClient, id_pemetaan_cpmk: string) => {
   return await prisma.$transaction(async (tx) => {
      await tx.mapping_cpmk_evaluasi.deleteMany({
         where: { id_pemetaan_cpmk },
      });

      await tx.mapping_cpmk_pembelajaran.deleteMany({
         where: { id_pemetaan_cpmk },
      });

      await tx.pemetaan_cpmk_cpl.deleteMany({
         where: { id_pemetaan_cpmk },
      });

      await tx.pemetaan_cpmk_mk.deleteMany({
         where: { id_pemetaan_cpmk },
      });

      await tx.rencana_evaluasi_cpmk.deleteMany({
         where: { id_pemetaan_cpmk },
      });

      await tx.pemetaan_cpmk.delete({
         where: { id: id_pemetaan_cpmk },
      });
   });
};

export const updateRencanaEvaluasiRepository = async (
   prisma: PrismaClient,
   payloadRencanaEvaluasi: RencanaEvaluasiPayload[],
   payloadRencanaEvaluasiCPMK: RencanaEvaluasiCpmkPayload[][],
) => {
   return prisma.$transaction(async (tx) => {
      for (let index = 0; index < payloadRencanaEvaluasi.length; index++) {
         const item = payloadRencanaEvaluasi[index];

         const rencanaEvaluasi = await tx.rencana_evaluasi.upsert({
            where: {
               id_matakuliah_id_tahun_kurikulum_id_program_studi_id_unsur_nilai_id_periode: {
                  id_matakuliah: item.id_matakuliah,
                  id_tahun_kurikulum: item.id_tahun_kurikulum,
                  id_program_studi: item.id_program_studi,
                  id_unsur_nilai: item.id_unsur_nilai,
                  id_periode: item.id_periode,
               },
            },
            create: {
               ...item,
               create_at: DateHelper.now(),
            },
            update: {
               ...item,
               update_at: DateHelper.now(),
            },
         });

         const cpmk = payloadRencanaEvaluasiCPMK[index] ?? [];

         for (const rec of cpmk) {
            await tx.rencana_evaluasi_cpmk.upsert({
               where: {
                  id_rencana_evaluasi_id_pemetaan_cpmk: {
                     id_rencana_evaluasi: rencanaEvaluasi.id,
                     id_pemetaan_cpmk: rec.id_pemetaan_cpmk,
                  },
               },
               create: {
                  ...rec,
                  id_rencana_evaluasi: rencanaEvaluasi.id,
               },
               update: {
                  ...rec,
                  id_rencana_evaluasi: rencanaEvaluasi.id,
                  user_modified: rec.user_modified,
               },
            });
         }
      }
   });
};
