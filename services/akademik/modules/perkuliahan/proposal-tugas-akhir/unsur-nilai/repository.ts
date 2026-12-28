import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { UnsurNilaiProposalPayload } from "../../../../../types/unsur_nilai_proposal";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.unsur_nilai_proposal.findMany({
         take: filter.take,
         skip: filter.skip,
         orderBy: {
            kode: "asc",
         },
         select: {
            id: true,
            kode: true,
            nama: true,
         },
      }),
      total: prisma.unsur_nilai_proposal.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const duplicateKodeRepository = async (prisma: PrismaClient, kode: string, id?: string) => {
   return await prisma.unsur_nilai_proposal.count({
      where: {
         kode,
         ...(id && {
            id: {
               not: id,
            },
         }),
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: UnsurNilaiProposalPayload) => {
   return await prisma.unsur_nilai_proposal.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: UnsurNilaiProposalPayload) => {
   return await prisma.unsur_nilai_proposal.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.unsur_nilai_proposal.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.unsur_nilai_proposal.findUnique({
      where: { id },
      select: {
         id: true,
         kode: true,
         nama: true,
      },
   });
};
