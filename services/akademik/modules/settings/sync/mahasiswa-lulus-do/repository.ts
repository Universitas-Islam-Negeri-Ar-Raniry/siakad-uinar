import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { LulusDoPayload } from "../../../../../types/lulus_do";

export const getRiwayatPendidikanRepository = async (prisma: PrismaClient, lastId?: string) => {
   return await prisma.riwayat_pendidikan.findMany({
      take: 500,
      skip: lastId ? 1 : 0,
      cursor: lastId
         ? {
              id: lastId,
           }
         : undefined,
      orderBy: {
         id: "asc",
      },
      select: {
         id: true,
         id_registrasi_mahasiswa: true,
      },
   });
};

export const syncLulusDORepository = async (prisma: PrismaClient, payload: LulusDoPayload[]) => {
   return await prisma.$transaction(
      payload.map((item) =>
         prisma.lulus_do.upsert({
            where: {
               id_riwayat_pendidikan: item.id_riwayat_pendidikan,
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};
