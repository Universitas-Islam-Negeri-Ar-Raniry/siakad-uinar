import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { getAllPengumumanRepository, getDetailPengumumanRepository } from "./repository";

type PengumumanRow = Awaited<ReturnType<typeof getDetailPengumumanRepository>>;

export const toPengumumanPublik = (row: NonNullable<PengumumanRow>) => ({
   id: row.id,
   judul: row.judul,
   ringkasan: row.ringkasan,
   isi: row.isi,
   tanggal: DateHelper.toISODate(row.tanggal_terbit),
});

export const getAllPengumumanService = async (prisma: PrismaClient, _request: FastifyRequest, reply: FastifyReply) => {
   const rows = await getAllPengumumanRepository(prisma);
   return reply.send({ success: true, data: rows.map(toPengumumanPublik) });
};

export const getDetailPengumumanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id } = request.params as { id: string };
   const row = await getDetailPengumumanRepository(prisma, id);
   if (!row) return reply.status(404).send({ success: false, message: "Pengumuman tidak ditemukan." });
   return reply.send({ success: true, data: toPengumumanPublik(row) });
};
