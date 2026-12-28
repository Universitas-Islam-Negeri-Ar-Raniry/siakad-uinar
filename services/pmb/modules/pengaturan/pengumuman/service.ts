import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";

type Payload = {
   judul: string;
   ringkasan: string;
   isi: string;
   tanggal_terbit: string;
   status: "DRAF" | "TERBIT";
};

const tanggal = (value: string) => new Date(`${value}T00:00:00.000Z`);

export const simpanPengumuman = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as Payload;
   const row = await prisma.pmb_pengumuman.create({
      data: { ...body, tanggal_terbit: tanggal(body.tanggal_terbit), update_at: new Date() },
   });
   return reply.status(201).send({ success: true, data: row });
};

export const ubahPengumuman = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id } = request.params as { id: string };
   const body = request.body as Payload;
   const existing = await prisma.pmb_pengumuman.findUnique({ where: { id } });
   if (!existing) return reply.status(404).send({ success: false, message: "Pengumuman tidak ditemukan." });
   const row = await prisma.pmb_pengumuman.update({
      where: { id },
      data: { ...body, tanggal_terbit: tanggal(body.tanggal_terbit), update_at: new Date() },
   });
   return reply.send({ success: true, data: row });
};

export const hapusPengumuman = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id } = request.params as { id: string };
   const existing = await prisma.pmb_pengumuman.findUnique({ where: { id } });
   if (!existing) return reply.status(404).send({ success: false, message: "Pengumuman tidak ditemukan." });
   await prisma.pmb_pengumuman.delete({ where: { id } });
   return reply.send({ success: true, message: "Pengumuman berhasil dihapus." });
};
