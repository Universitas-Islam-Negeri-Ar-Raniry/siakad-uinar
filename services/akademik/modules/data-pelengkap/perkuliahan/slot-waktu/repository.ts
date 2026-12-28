import { PrismaClient, type jenis_waktu } from "../../../../../../generated/prisma/client";
import { SlotWaktuPayload } from "../../../../../types/slot_waktu";

/** Kolom `time` dibaca Prisma sebagai tanggal 1970-01-01 UTC; client utama mengubahnya jadi string ISO, jadi terima keduanya. */
const keJam = (waktu: Date | string) => new Date(waktu).toISOString().slice(11, 19);

export const getAllRepository = async (prisma: PrismaClient) => {
   const rows = await prisma.slot_waktu.findMany({
      orderBy: { waktu: "asc" },
      select: { id: true, waktu: true, jenis: true },
   });

   const ambil = (jenis: jenis_waktu) => rows.filter((row) => row.jenis === jenis).map((row) => ({ id: row.id, waktu: keJam(row.waktu) }));

   return {
      pagi: ambil("pagi"),
      siang: ambil("siang"),
      malam: ambil("malam"),
   };
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   const row = await prisma.slot_waktu.findUnique({
      where: { id },
      select: { id: true, waktu: true, jenis: true },
   });

   return row && { ...row, waktu: keJam(row.waktu) };
};

export const createRepository = async (prisma: PrismaClient, payload: SlotWaktuPayload) => {
   return await prisma.slot_waktu.create({
      data: payload,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: SlotWaktuPayload) => {
   return await prisma.slot_waktu.update({
      where: { id },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.slot_waktu.delete({
      where: { id },
   });
};
