import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { getAllProdiRepository, getDetailProdiRepository, ProdiPublikRow } from "./repository";

export const toProdiPublik = (row: ProdiPublikRow) => ({
   id: row.id,
   kode: row.kode,
   nama: row.nama,
   nama_singkat: row.nama_singkat,
   jenjang: row.tingkat_pend.jenjang,
   fakultas: row.fakultas,
   gelar: row.gelar,
   gelar_singkat: row.gelar_singkat,
   akreditasi: row.akreditasi_program_studi?.akreditasi?.nama ?? null,
   deskripsi: row.informasi_program_studi?.deskripsi ?? null,
   visi: row.informasi_program_studi?.visi ?? null,
   misi: row.informasi_program_studi?.misi ?? null,
   prospek_karier: row.informasi_program_studi?.prospek_karier ?? null,
   kontak: row.kontak_program_studi
      ? { email: row.kontak_program_studi.email, telepon: row.kontak_program_studi.telepon }
      : null,
});

export const getAllProdiService = async (prisma: PrismaClient, _request: FastifyRequest, reply: FastifyReply) => {
   const rows = await getAllProdiRepository(prisma);
   return reply.send({ success: true, data: rows.map(toProdiPublik) });
};

export const getDetailProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id } = request.params as { id: string };
   const row = await getDetailProdiRepository(prisma, id);
   if (!row) return reply.status(404).send({ success: false, message: "Program studi tidak ditemukan." });
   return reply.send({ success: true, data: toProdiPublik(row) });
};
