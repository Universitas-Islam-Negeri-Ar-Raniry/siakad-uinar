import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { KrsPayload } from "../../../../../types/krs";
import { KrsDetailPayload } from "../../../../../types/krs_detail";

export const getDaftarStatusSemesterMahasiswaRepository = async (prisma: PrismaClient, lastID?: string) => {
   return await prisma.status_semester.findMany({
      take: 500,
      orderBy: {
         id: "asc",
      },
      where: {
         ...(lastID && {
            id: { gt: lastID },
         }),
      },
      select: {
         id: true,
         id_semester: true,
         riwayat_pendidikan: {
            select: {
               id: true,
               nim: true,
            },
         },
      },
   });
};

export const getTotalRiwayatPendidikanRepository = async (prisma: PrismaClient) => {
   return await prisma.status_semester.count();
};

export const syncKRSRowRepository = async (prisma: PrismaClient, payload: KrsPayload) => {
   return await prisma.krs.upsert({
      where: {
         id_riwayat_pendidikan_id_periode: {
            id_riwayat_pendidikan: payload.id_riwayat_pendidikan,
            id_periode: payload.id_periode,
         },
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
      select: {
         id: true,
      },
   });
};

export const getKelasKuliahRepository = async (prisma: PrismaClient, id_sevima: string[]) => {
   return await prisma.kelas_kuliah.findMany({
      where: {
         id_sevima: {
            in: id_sevima,
         },
      },
      select: {
         id: true,
         id_sevima: true,
      },
   });
};

export const submitKRSDetailRepository = async (prisma: PrismaClient, payload: KrsDetailPayload[]) => {
   return await prisma.krs_detail.createMany({
      data: payload.map((item) => ({
         ...item,
         nilai_detail: item.nilai_detail as Prisma.InputJsonValue,
      })),
      skipDuplicates: true,
   });
};
