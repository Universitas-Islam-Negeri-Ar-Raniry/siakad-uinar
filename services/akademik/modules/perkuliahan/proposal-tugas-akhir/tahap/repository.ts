import { PrismaClient } from "../../../../../../generated/prisma/client";
import { TahapProposalPayload } from "../../../../../types/tahap_proposal";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.tahap_proposal.findMany({
         orderBy: {
            id: "asc",
         },
         select: {
            id: true,
            nama: true,
         },
      }),
      total: prisma.tahap_proposal.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: TahapProposalPayload) => {
   return await prisma.tahap_proposal.create({
      data: payload,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: TahapProposalPayload) => {
   return await prisma.tahap_proposal.update({
      where: { id },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.tahap_proposal.delete({
      where: {
         id,
      },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.tahap_proposal.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
      },
   });
};
