import { SistemKuliahPayload } from "../../../../../types/sistem_kuliah";

export const getAllRepository = async (prisma: any, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.sistem_kuliah.findMany({
         take,
         skip: take * skip,
         select: {
            id: true,
            nama: true,
         },
      }),
      prisma.sistem_kuliah.count(),
   ]);

   return { data, total };
};

export const getDetailRepository = async (prisma: any, id: string) => {
   return await prisma.sistem_kuliah.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
      },
   });
};

export const createRepository = async (prisma: any, data: SistemKuliahPayload) => {
   return await prisma.sistem_kuliah.create({
      data,
   });
};

export const updateRepository = async (prisma: any, id: string, data: SistemKuliahPayload) => {
   return await prisma.sistem_kuliah.update({
      where: { id },
      data,
   });
};

export const deleteRepository = async (prisma: any, id: string) => {
   return await prisma.sistem_kuliah.delete({
      where: { id },
   });
};
