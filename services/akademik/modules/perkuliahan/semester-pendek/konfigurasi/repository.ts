import { PrismaClient } from "../../../../../../generated/prisma/client";
import { KonfigurasiSemesterPendekPayload } from "../../../../../types/konfigurasi_semester_pendek";
import { DateHelper } from "../../../../common/date";

export const getAllRepository = async (prisma: PrismaClient) => {
   const aturan = await getAturanSemesterAktifRepository(prisma);

   return await prisma.fakultas.findMany({
      orderBy: {
         nama: "asc",
      },
      select: {
         id: true,
         nama: true,
         program_studi: {
            orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
            select: {
               id: true,
               nama: true,
               tingkat_pend: {
                  select: {
                     jenjang: true,
                  },
               },
               konfigurasi_semester_pendek: {
                  where: {
                     id_aturan_semester_pendek: aturan?.id_periode,
                  },
                  select: {
                     id: true,
                     id_program_studi: true,
                     buka_sp: true,
                     sistem_kuliah: {
                        select: {
                           nama: true,
                        },
                     },
                     tarif: true,
                  },
               },
            },
         },
      },
   });
};

export const getAturanSemesterAktifRepository = async (prisma: PrismaClient) => {
   return await prisma.aturan_semester_pendek.findFirst({
      where: {
         status: "AKTIF",
      },
      select: {
         id_periode: true,
      },
   });
};

export const submitKonfigurasiRepository = async (prisma: PrismaClient, payload: KonfigurasiSemesterPendekPayload[]) => {
   return await prisma.$transaction(
      payload.map((item) =>
         prisma.konfigurasi_semester_pendek.upsert({
            where: {
               id_program_studi_id_aturan_semester_pendek: {
                  id_program_studi: item.id_program_studi,
                  id_aturan_semester_pendek: item.id_aturan_semester_pendek,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      sistem_kuliah: prisma.sistem_kuliah.findMany({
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
