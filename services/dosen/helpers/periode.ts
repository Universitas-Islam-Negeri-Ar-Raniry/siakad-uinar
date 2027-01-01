import type { PrismaClient } from "../../../generated/prisma/client";

export const getIdPeriodeAktif = async (prisma: PrismaClient): Promise<number | null> => {
   const periode = await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      orderBy: {
         id_periode: "desc",
      },
      select: {
         id_periode: true,
      },
   });

   return periode ? Number(periode.id_periode) : null;
};
