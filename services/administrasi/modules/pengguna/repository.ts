import { PrismaClient } from "../../../../generated/prisma/client";
import { PenggunaPayload } from "../../../types/pengguna";
import { PenggunaModuleAksesPayload } from "../../../types/pengguna_module_akses";
import { querystring } from "../../common/schema";
import { DateHelper } from "../../helpers/date";

export const getPenggunaRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.pengguna.findMany({
         take: filter.take,
         skip: filter.skip,
         orderBy: { username: "asc" },
      }),
      total: prisma.pengguna.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const checkDuplicateUsernameRepository = async (prisma: PrismaClient, username: string, existUsername?: string) => {
   return await prisma.pengguna.count({
      where: {
         username,
         ...(existUsername && {
            username: {
               not: existUsername,
            },
         }),
      },
   });
};

export const createPenggunaRepository = async (prisma: PrismaClient, payload: PenggunaPayload) => {
   return await prisma.pengguna.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updatePenggunaRepository = async (prisma: PrismaClient, username: string, payload: Partial<PenggunaPayload>) => {
   return await prisma.pengguna.update({
      where: { username },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const createPenggunaModuleAksesRepository = async (prisma: PrismaClient, payload: PenggunaModuleAksesPayload[]) => {
   return await prisma.pengguna_module_akses.createMany({
      data: payload,
      skipDuplicates: true,
   });
};

export const deletePenggunaAksesRepository = async (prisma: PrismaClient, username: string) => {
   return await prisma.pengguna_module_akses.deleteMany({
      where: { username },
   });
};

export const deletePenggunaRepository = async (prisma: PrismaClient, username: string) => {
   return await prisma.pengguna.delete({
      where: { username },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, username: string) => {
   return await prisma.pengguna.findUnique({
      where: { username },
      select: {
         username: true,
         role_akses: true,
         pengguna_module_akses: true,
      },
   });
};
