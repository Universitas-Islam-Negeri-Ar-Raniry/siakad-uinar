import { PrismaClient } from "../../../../../../generated/prisma/client";
import { program_studiWhereInput } from "../../../../../../generated/prisma/models";
import { InfoSkpiPayload } from "../../../../../types/info_skpi";
import { SkpiKemampuanKerjaPayload } from "../../../../../types/skpi_kemampuan_kerja";
import { SkpiKkniPayload } from "../../../../../types/skpi_kkni";
import { SkpiPenguasaanPayload } from "../../../../../types/skpi_penguasaan";
import { DateHelper } from "../../../../common/date";
import { querystring } from "../../../../common/querystring";
import { SkpiSikapPayload } from "../../../../../types/skpi_sikap";

type InfoSkpiUpsertPayload = Omit<InfoSkpiPayload, "id_program_studi">;

export const upsertInfoSKPIRepository = async (prisma: PrismaClient, id_program_studi: string, payload: InfoSkpiUpsertPayload) => {
   return await prisma.info_skpi.upsert({
      where: { id_program_studi },
      create: { id_program_studi, ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const upsertKemampuanKerjaRepository = async (
   prisma: PrismaClient,
   id_program_studi: string,
   payload: Omit<SkpiKemampuanKerjaPayload, "id_program_studi">,
) => {
   return await prisma.skpi_kemampuan_kerja.upsert({
      where: { id_program_studi },
      create: { id_program_studi, ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const upsertKKNIRepository = async (
   prisma: PrismaClient,
   id_program_studi: string,
   payload: Omit<SkpiKkniPayload, "id_program_studi">,
) => {
   return await prisma.skpi_kkni.upsert({
      where: { id_program_studi },
      create: { id_program_studi, ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const upsertPenguasaanRepository = async (
   prisma: PrismaClient,
   id_program_studi: string,
   payload: Omit<SkpiPenguasaanPayload, "id_program_studi">,
) => {
   return await prisma.skpi_penguasaan.upsert({
      where: { id_program_studi },
      create: { id_program_studi, ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const upsertSikapRepository = async (
   prisma: PrismaClient,
   id_program_studi: string,
   payload: Omit<SkpiSikapPayload, "id_program_studi">,
) => {
   return await prisma.skpi_sikap.upsert({
      where: { id_program_studi },
      create: { id_program_studi, ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const whereOR: program_studiWhereInput[] = [
      {
         nama: {
            contains: filter.search,
            mode: "insensitive",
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

   const where: program_studiWhereInput = {
      ...(whereOR && { OR: whereOR }),
   };

   const queries = {
      data: prisma.program_studi.findMany({
         take: filter.take,
         skip: filter.skip,
         orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
         where,
         select: {
            id: true,
            nama: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
            info_skpi: {
               select: {
                  tingkat_pend: {
                     select: {
                        jenjang: true,
                        keterangan: true,
                     },
                  },
                  lama_studi: true,
                  jenis_pendidikan: true,
                  jenis_pendidikan_lanjut: true,
                  bahasa_pengantar: true,
               },
            },
         },
      }),
      total: prisma.program_studi.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailRepository = async (prisma: PrismaClient, id_program_studi: string) => {
   return await prisma.program_studi.findUnique({
      where: { id: id_program_studi },
      select: {
         id: true,
         nama: true,
         tingkat_pend: {
            select: {
               jenjang: true,
               keterangan: true,
            },
         },
         info_skpi: {
            select: {
               format_nomor: true,
               tingkat_pend: {
                  select: {
                     jenjang: true,
                     keterangan: true,
                  },
               },
               syarat_penerimaan: true,
               syarat_penerimaan_en: true,
               lama_studi: true,
               jenis_pendidikan: true,
               jenis_pendidikan_en: true,
               jenis_pendidikan_lanjut: true,
               jenis_pendidikan_lanjut_en: true,
               level_kkni: true,
               status_profesi: true,
               bahasa_pengantar: true,
               bahasa_pengantar_en: true,
               id_tingkat_pend_lanjutan: true,
            },
         },
         skpi_kemampuan_kerja: {
            select: {
               kemampuan: true,
               kemampuan_en: true,
            },
         },
         skpi_kkni: {
            select: {
               pendahuluan: true,
               pendahuluan_en: true,
               info_kkni: true,
               info_kkni_en: true,
            },
         },
         skpi_penguasaan: {
            select: {
               penguasaan: true,
               penguasaan_en: true,
            },
         },
         skpi_sikap: {
            select: {
               sikap: true,
               sikap_en: true,
            },
         },
      },
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      tingkat_pend: prisma.tingkat_pend.findMany({
         orderBy: { jenjang: "asc" },
         select: {
            id: true,
            jenjang: true,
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
