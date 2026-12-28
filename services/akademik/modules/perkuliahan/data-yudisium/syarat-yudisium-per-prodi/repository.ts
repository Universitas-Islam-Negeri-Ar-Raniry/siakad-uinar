import { PrismaClient } from "../../../../../../generated/prisma/client";
import { syarat_yudisium_masterWhereInput } from "../../../../../../generated/prisma/models";
import { DateHelper } from "../../../../common/date";
import { SyaratYudisiumFakultasPayload } from "../../../../../types/syarat_yudisium_fakultas";
import { SyaratYudisiumMasterPayload } from "../../../../../types/syarat_yudisium_master";
import { SyaratYudisiumPerProdiPayload } from "../../../../../types/syarat_yudisium_per_prodi";
import { SyaratYudisiumProdiPayload } from "../../../../../types/syarat_yudisium_prodi";
import { FilterParams } from "./schema";

export const getAllRepository = async (prisma: PrismaClient, filter: FilterParams) => {
   const whereOR: syarat_yudisium_masterWhereInput[] = [];

   const where: syarat_yudisium_masterWhereInput = {};

   const queries = {
      data: prisma.syarat_yudisium_master.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            periode: {
               select: {
                  nama: true,
               },
            },
            level: true,
            syarat_yudisium_per_prodi: {
               select: {
                  wajib: true,
                  upload_berkas: true,
                  syarat_yudisium: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
            syarat_yudisium_fakultas: {
               select: {
                  fakultas: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
            syarat_yudisium_prodi: {
               select: {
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
         },
      }),
      total: prisma.syarat_yudisium_master.count(),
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
         orderBy: {
            nama: "asc",
         },
         select: {
            id: true,
            nama: true,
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
      syarat_yudisium: prisma.syarat_yudisium.findMany({
         where: {
            aktif: "IYA",
         },
         select: {
            id: true,
            nama: true,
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

export const upsertSyaratYudisiumMasterRepository = async (prisma: PrismaClient, payload: SyaratYudisiumMasterPayload) => {
   return await prisma.syarat_yudisium_master.upsert({
      where: {
         id_periode_level: {
            id_periode: payload.id_periode,
            level: payload.level,
         },
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
      select: {
         id: true,
      },
   });
};

export const upsertRepository = async (prisma: PrismaClient, payload: SyaratYudisiumPerProdiPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.syarat_yudisium_per_prodi.upsert({
            where: {
               id_syarat_yudisium_id_syarat_yudisium_master: {
                  id_syarat_yudisium: item.id_syarat_yudisium,
                  id_syarat_yudisium_master: item.id_syarat_yudisium_master,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
            select: {
               id: true,
            },
         }),
      ),
   );
};

export const upsertSyaratYudisiumFakultasRepository = async (prisma: PrismaClient, payload: SyaratYudisiumFakultasPayload) => {
   return await prisma.syarat_yudisium_fakultas.upsert({
      where: {
         id_syarat_yudisium_master: payload.id_syarat_yudisium_master,
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { user_modified: payload.user_modified, update_at: DateHelper.now() },
   });
};

export const upsertSyaratYudisiumProdiRepository = async (prisma: PrismaClient, payload: SyaratYudisiumProdiPayload) => {
   return await prisma.syarat_yudisium_prodi.upsert({
      where: {
         id_syarat_yudisium_master: payload.id_syarat_yudisium_master,
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   await prisma.$transaction(async (tx) => {
      await tx.syarat_yudisium_per_prodi.deleteMany({ where: { id_syarat_yudisium_master: id } });

      await tx.syarat_yudisium_prodi.deleteMany({
         where: {
            id_syarat_yudisium_master: id,
         },
      });

      await tx.syarat_yudisium_fakultas.deleteMany({
         where: {
            id_syarat_yudisium_master: id,
         },
      });

      await tx.syarat_yudisium_master.delete({
         where: { id },
      });
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.syarat_yudisium_master.findUnique({
      where: { id },
      select: {
         id: true,
         id_periode: true,
         level: true,
         syarat_yudisium_fakultas: {
            select: {
               id_fakultas: true,
            },
         },
         syarat_yudisium_prodi: {
            select: {
               id_program_studi: true,
            },
         },
         syarat_yudisium_per_prodi: {
            select: {
               id_syarat_yudisium: true,
               wajib: true,
               upload_berkas: true,
            },
         },
      },
   });
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode.findMany({
         orderBy: { id_periode: "desc" },
         select: {
            id_periode: true,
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
