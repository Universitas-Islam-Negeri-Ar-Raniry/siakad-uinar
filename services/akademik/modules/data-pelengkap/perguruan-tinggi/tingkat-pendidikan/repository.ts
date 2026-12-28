import { TingkatPendPayload } from "../../../../../types/tingkat_pend";

export const getAllRepository = async (prisma: any, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.tingkat_pend.findMany({
         take,
         skip: take * skip,
         orderBy: { jenjang: "asc" },
      }),
      prisma.tingkat_pend.count(),
   ]);

   return { data, total };
};

export const getDetailRepository = async (prisma: any, id: string) => {
   return await prisma.tingkat_pend.findUnique({
      where: { id },
   });
};

export const updateRepository = async (prisma: any, id: string, data: TingkatPendPayload) => {
   return await prisma.tingkat_pend.update({
      where: { id },
      data,
   });
};

export const createRepository = async (prisma: any, data: TingkatPendPayload) => {
   return await prisma.tingkat_pend.create({ data });
};

export const deleteRepository = async (prisma: any, id: string) => {
   return await prisma.tingkat_pend.delete({
      where: { id },
   });
};
