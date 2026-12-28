import _ from "lodash";
import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { aturan_tugas_akhirWhereInput } from "../../../../../../generated/prisma/models";
import { DateHelper } from "../../../../common/date";
import { AturanTugasAkhirPayload } from "../../../../../types/aturan_tugas_akhir";
import { KomposisiNilaiTugasAkhirPayload } from "../../../../../types/komposisi_nilai_tugas_akhir";
import { LevelAturanTugasAkhir } from "../../../../../types/level_aturan_tugas_akhir";
import { SyaratTugasAkhirPayload } from "../../../../../types/syarat_tugas_akhir";
import { TahapAturanTugasAkhirPayload } from "../../../../../types/tahap_aturan_tugas_akhir";
import { GetAllFilter } from "./schema";
import { remember } from "../../../../helpers/redis/cache";
import { KomponenKomposisiNilaiTaPayload } from "../../../../../types/komponen_komposisi_nilai_ta";

const groupIDProgramStudi = async (prisma: PrismaClient) => {
   return remember({
      key: "groupIDProgramStudi",
      callback: async () => {
         const data = await prisma.program_studi.findMany({
            select: {
               id_fakultas: true,
               id: true,
            },
         });

         return _.mapValues(_.groupBy(data, "id_fakultas"), (items) => items.map((item) => item.id));
      },
   });
};

export const getAllRepository = async (prisma: PrismaClient, filter: GetAllFilter) => {
   const groupBYIDfakultas = await groupIDProgramStudi(prisma);

   const whereOR: aturan_tugas_akhirWhereInput[] = [
      {
         jenis_aktivitas_mahasiswa: {
            nama: {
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
      {
         fakultas: {
            nama: {
               contains: filter.search,
               mode: "insensitive",
            },
         },
      },
   ];

   const where: aturan_tugas_akhirWhereInput = {
      ...(filter.level === "FAKULTAS" &&
         filter.id_fakultas && {
            OR: [{ id_fakultas: filter.id_fakultas }, { id_program_studi: { in: groupBYIDfakultas[String(filter.id_fakultas)] ?? [] } }],
         }),
      ...(filter.level === "PROGRAM_STUDI" &&
         filter.id_program_studi && {
            id_program_studi: filter.id_program_studi,
         }),
      ...(filter.id_jenis_aktivitas_mahasiswa && {
         id_jenis_aktivitas_mahasiswa: filter.id_jenis_aktivitas_mahasiswa,
      }),
      ...(filter.id_periode && {
         id_periode: filter.id_periode,
      }),
      ...(filter.search && {
         OR: whereOR,
      }),
   };

   const queries = {
      data: prisma.aturan_tugas_akhir.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: {
            id: true,
            fakultas: {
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
            level: true,
            periode: {
               select: {
                  nama: true,
               },
            },
            jenis_aktivitas_mahasiswa: {
               select: {
                  nama: true,
               },
            },
            _count: {
               select: {
                  tahap_aturan_tugas_akhir: true,
               },
            },
         },
      }),
      total: prisma.aturan_tugas_akhir.count({ where }),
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
      periode: prisma.periode
         .findMany({
            orderBy: { id_periode: "desc" },
            select: {
               id_periode: true,
               nama: true,
            },
         })
         .then((items) => items.filter((e) => !String(e.id_periode).endsWith("3"))),
      fakultas: prisma.fakultas.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
      program_studi: prisma.program_studi.findMany({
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
      jenis_aktivitas_mahasiswa: prisma.jenis_aktivitas_mahasiswa.findMany({
         orderBy: { nama: "asc" },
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

export const getOptionsFormsRepository = async (prisma: PrismaClient) => {
   const queries = {
      fakultas: prisma.fakultas.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
      program_studi: prisma.program_studi.findMany({
         orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
         select: {
            id: true,
            nama: true,
            id_fakultas: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
            informasi_akademik_program_studi: {
               select: {
                  id_jenis_aktivitas_mahasiswa: true,
               },
            },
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
         .then((items) => items.filter((e) => !String(e.id_periode).endsWith("3"))),
      jenis_aktivitas_mahasiswa: prisma.jenis_aktivitas_mahasiswa.findMany({
         orderBy: { nama: "asc" },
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

export const createRepository = async (prisma: PrismaClient, payload: AturanTugasAkhirPayload) => {
   return await prisma.aturan_tugas_akhir.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.aturan_tugas_akhir.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.aturan_tugas_akhir.findUnique({
      where: { id },
      select: {
         id: true,
         id_fakultas: true,
         fakultas: {
            select: {
               nama: true,
            },
         },
         id_program_studi: true,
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
         level: true,
         id_periode: true,
         periode: {
            select: {
               nama: true,
            },
         },
         id_jenis_aktivitas_mahasiswa: true,
         jenis_aktivitas_mahasiswa: {
            select: {
               nama: true,
            },
         },
      },
   });
};

export const getOptionsFormsDetailTahapRepository = async (prisma: PrismaClient) => {
   const queries = {
      tahap_tugas_akhir: prisma.tahap_tugas_akhir.findMany({
         orderBy: { nama: "asc" },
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

export const createDetailTahapRepository = async (prisma: PrismaClient, payload: TahapAturanTugasAkhirPayload) => {
   return await prisma.tahap_aturan_tugas_akhir.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateDetailTahapRepository = async (prisma: PrismaClient, id: string, payload: TahapAturanTugasAkhirPayload) => {
   return await prisma.tahap_aturan_tugas_akhir.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteDetailTahapRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.tahap_aturan_tugas_akhir.delete({
      where: { id },
   });
};

export const getAllDetailTahapRepository = async (prisma: PrismaClient, id_aturan_tugas_akhir: string) => {
   return await prisma.tahap_aturan_tugas_akhir.findMany({
      where: { id_aturan_tugas_akhir },
      select: {
         id: true,
         apakah_ujian: true,
         urutan: true,
         id_tahap_tugas_akhir: true,
         tahap_tugas_akhir: {
            select: {
               nama: true,
            },
         },
      },
   });
};

export const getDetailDetailTahapRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.tahap_aturan_tugas_akhir.findUnique({
      where: {
         id,
      },
      select: {
         id: true,
         apakah_ujian: true,
         id_aturan_tugas_akhir: true,
         urutan: true,
         id_tahap_tugas_akhir: true,
      },
   });
};

export const getOptionsFormsSyaratTugasAkhirRepository = async (prisma: PrismaClient) => {
   const queries = {
      referensi_tugas_akhir: prisma.referensi_tugas_akhir.findMany({
         orderBy: {
            nama: "asc",
         },
         where: {
            aktif: "IYA",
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

export const createSyaratTugasAkhirRepository = async (prisma: PrismaClient, payload: SyaratTugasAkhirPayload) => {
   return await prisma.syarat_tugas_akhir.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateSyaratTugasAkhirRepository = async (prisma: PrismaClient, id: string, payload: SyaratTugasAkhirPayload) => {
   return await prisma.syarat_tugas_akhir.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const getAllSyaratTugasAkhirRepository = async (prisma: PrismaClient, id_tahap_aturan_tugas_akhir: string) => {
   return await prisma.syarat_tugas_akhir.findMany({
      where: {
         id_tahap_aturan_tugas_akhir,
      },
      select: {
         id: true,
         referensi_tugas_akhir: {
            select: {
               nama: true,
            },
         },
         keterangan: true,
         upload_berkas: true,
         jumlah_dokumen: true,
         aktif: true,
      },
   });
};

export const getDetailSyaratTugasAkhirRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.syarat_tugas_akhir.findUnique({
      where: { id },
      select: {
         id: true,
         id_tahap_aturan_tugas_akhir: true,
         id_referensi_tugas_akhir: true,
         referensi_tugas_akhir: {
            select: {
               nama: true,
            },
         },
         keterangan: true,
         upload_berkas: true,
         jumlah_dokumen: true,
         aktif: true,
      },
   });
};

export const deleteSyaratTugasAkhirRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.syarat_tugas_akhir.delete({
      where: { id },
   });
};

export const getOptionsFormsKomposisiNilaiTugasAkhirRepository = async (prisma: PrismaClient) => {
   const queries = {
      unsur_nilai_tugas_akhir: prisma.unsur_nilai_tugas_akhir.findMany({
         orderBy: { kode: "asc" },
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

export const upsertKomponenKomposisiNilaiTugasAkhirRepository = async (
   prisma: Prisma.TransactionClient,
   payload: KomponenKomposisiNilaiTaPayload[],
   id_aturan_tugas_akhir: string,
) => {
   const combinations = payload.map((item) => ({
      jenis: item.jenis,
   }));

   await prisma.komponen_komposisi_nilai_ta.deleteMany({
      where: {
         id_aturan_tugas_akhir,
         NOT: {
            OR: combinations,
         },
      },
   });

   return await Promise.all(
      payload.map((item) =>
         prisma.komponen_komposisi_nilai_ta.upsert({
            where: {
               id_aturan_tugas_akhir_jenis: {
                  id_aturan_tugas_akhir: item.id_aturan_tugas_akhir,
                  jenis: item.jenis,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const upsertKomposisiNilaiTugasAkhirRepository = async (
   prisma: Prisma.TransactionClient,
   payload: KomposisiNilaiTugasAkhirPayload[],
) => {
   if (payload.length === 0) {
      return;
   }

   const idAturanTugasAkhir = payload[0].id_aturan_tugas_akhir;

   /**
    * Kombinasi data yang dikirim dari frontend.
    *
    * Kombinasi unik:
    * id_aturan_tugas_akhir
    * + jenis
    * + id_unsur_nilai_tugas_akhir
    */
   const combinations = payload.map((item) => ({
      jenis: item.jenis,
      id_unsur_nilai_tugas_akhir: item.id_unsur_nilai_tugas_akhir,
   }));

   /**
    * Hapus data yang sudah ada di database
    * tetapi tidak lagi dikirim oleh frontend.
    */
   await prisma.komposisi_nilai_tugas_akhir.deleteMany({
      where: {
         id_aturan_tugas_akhir: idAturanTugasAkhir,
         NOT: {
            OR: combinations,
         },
      },
   });

   /**
    * Upsert data dari payload.
    */
   await Promise.all(
      payload.map((item) =>
         prisma.komposisi_nilai_tugas_akhir.upsert({
            where: {
               id_aturan_tugas_akhir_jenis_id_unsur_nilai_tugas_akhir: {
                  id_aturan_tugas_akhir: item.id_aturan_tugas_akhir,
                  jenis: item.jenis,
                  id_unsur_nilai_tugas_akhir: item.id_unsur_nilai_tugas_akhir,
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
         }),
      ),
   );
};

export const getAllKomposisiNilaiTugasAkhirRepository = async (prisma: PrismaClient, id_aturan_tugas_akhir: string) => {
   const queries = {
      komposisi_nilai_tugas_akhir: prisma.komposisi_nilai_tugas_akhir.findMany({
         where: { id_aturan_tugas_akhir },
         select: {
            id: true,
            jenis: true,
            id_aturan_tugas_akhir: true,
            id_unsur_nilai_tugas_akhir: true,
            unsur_nilai_tugas_akhir: {
               select: {
                  nama: true,
               },
            },
            persentase: true,
         },
      }),
      komponen_komposisi_nilai_ta: prisma.komponen_komposisi_nilai_ta.findMany({
         where: { id_aturan_tugas_akhir },
         select: {
            id: true,
            jenis: true,
            persentase: true,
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

export const checkDuplicateDataRepository = async (prisma: PrismaClient, payload: AturanTugasAkhirPayload & { unit: string }) => {
   const level = payload.level as LevelAturanTugasAkhir;

   const where: aturan_tugas_akhirWhereInput = {
      level,
      id_periode: payload.id_periode,
      id_jenis_aktivitas_mahasiswa: payload.id_jenis_aktivitas_mahasiswa,
      ...(level === "FAKULTAS" && {
         id_fakultas: payload.id_fakultas,
      }),
      ...(level === "PROGRAM_STUDI" && {
         id_program_studi: payload.id_program_studi || undefined,
      }),
   };

   return prisma.aturan_tugas_akhir.count({
      where,
   });
};
