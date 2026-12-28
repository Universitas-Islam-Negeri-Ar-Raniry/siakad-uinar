import type { FastifyReply, FastifyRequest } from "fastify";
import type { PrismaClient } from "../../../../../../generated/prisma/client";
import type { FilterBiodata, StatusLaporan } from "./aturan";
import { eksporBiodata } from "./excel";
import { pilihKolom } from "./kolom";
import { getBarisEksporRepository, getBiodataRepository, getOpsiRepository } from "./repository";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;

type QueryBiodata = {
   limit?: string | number;
   page?: string | number;
   id_periode?: string | number;
   id_jalur_pendaftaran?: string | number;
   id_gelombang?: string;
   id_sistem_kuliah?: string;
   id_jenis_seleksi?: string;
   id_program_studi?: string;
   status?: StatusLaporan | "";
   tanggal_awal?: string;
   tanggal_akhir?: string;
   kolom?: string;
};

const bacaFilter = (q: QueryBiodata): FilterBiodata => ({
   id_periode: Number(q.id_periode) || undefined,
   id_jalur_pendaftaran: Number(q.id_jalur_pendaftaran) || undefined,
   id_gelombang: q.id_gelombang || undefined,
   id_sistem_kuliah: q.id_sistem_kuliah || undefined,
   id_jenis_seleksi: q.id_jenis_seleksi || undefined,
   id_program_studi: q.id_program_studi || undefined,
   status: q.status || undefined,
   tanggal_awal: q.tanggal_awal || undefined,
   tanggal_akhir: q.tanggal_akhir || undefined,
});

export const getOpsiService: Handler = async (prisma, _request, reply) => reply.send({ success: true, data: await getOpsiRepository(prisma) });

export const getBiodataService: Handler = async (prisma, request, reply) => {
   const query = request.query as QueryBiodata;
   const take = Number(query.limit) || 25;
   return reply.send({ success: true, ...(await getBiodataRepository(prisma, bacaFilter(query), { take, skip: take * (Number(query.page) || 0) })) });
};

export const eksporBiodataService: Handler = async (prisma, request, reply) => {
   const query = request.query as QueryBiodata;
   const kolom = pilihKolom(query.kolom ? query.kolom.split(",") : []);
   if (!kolom) return reply.status(400).send({ success: false, message: "Ada kolom ekspor yang tidak dikenal. Muat ulang halaman, lalu coba lagi." });
   const buffer = await eksporBiodata(kolom, await getBarisEksporRepository(prisma, bacaFilter(query), kolom));
   return reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .header("Content-Disposition", 'attachment; filename="biodata-pendaftar.xlsx"')
      .header("Cache-Control", "private, no-store")
      .send(buffer);
};
