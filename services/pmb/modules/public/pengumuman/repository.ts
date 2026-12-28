import { PrismaClient } from "../../../../../generated/prisma/client";

export const getAllPengumumanRepository = async (prisma: PrismaClient) =>
   await prisma.pmb_pengumuman.findMany({
      where: { status: "TERBIT" },
      orderBy: [{ tanggal_terbit: "desc" }, { create_at: "desc" }],
   });

export const getDetailPengumumanRepository = async (prisma: PrismaClient, id: string) =>
   await prisma.pmb_pengumuman.findFirst({
      where: { id, status: "TERBIT" },
   });
