import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { KomposisiNilaiProposalPayload } from "../../../../../types/komposisi_nilai_proposal";

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      tingkat_pend: prisma.tingkat_pend.findMany({
         orderBy: {
            jenjang: "asc",
         },
         select: {
            id: true,
            jenjang: true,
         },
      }),
      unsur_nilai_proposal: prisma.unsur_nilai_proposal.findMany({
         orderBy: {
            nama: "asc",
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

export const getAllRepository = async (prisma: PrismaClient, id_tingkat_pend: string[]) => {
   return await prisma.komposisi_nilai_proposal.findMany({
      where: {
         id_tingkat_pend: { in: id_tingkat_pend },
      },
      select: {
         id: true,
         id_tingkat_pend: true,
         unsur_nilai_proposal: {
            select: {
               nama: true,
            },
         },
         persentase: true,
      },
   });
};

export const checkDuplicateUniqueRepository = async (
   prisma: PrismaClient,
   payload: {
      id_tingkat_pend: string;
      id_unsur_nilai_proposal: string;
   },
) => {
   return await prisma.komposisi_nilai_proposal.count({
      where: {
         id_tingkat_pend: payload.id_tingkat_pend,
         id_unsur_nilai_proposal: payload.id_unsur_nilai_proposal,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: KomposisiNilaiProposalPayload) => {
   return await prisma.komposisi_nilai_proposal.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.komposisi_nilai_proposal.delete({
      where: { id },
   });
};
