import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../generated/prisma/client";
import { forgetByPattern } from "../../helpers/redis/cache";
import { eksporPeminat } from "../kelulusan/excel";
import { POLA_CACHE_KELENGKAPAN } from "../seleksi/kelengkapan-syarat/aturan";
import type { FilterOds, StatusAkun } from "./aturan";
import {
   getBarisEksporPeminatRepository,
   getDaftarUlangOdsRepository,
   getOpsiRepository,
   getPeminatRepository,
   getPendaftarOdsRepository,
   getPesertaSeleksiRepository,
   getRingkasanRepository,
   ubahDihubungiRepository,
   type Halaman,
} from "./repository";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;
type QueryOds = {
   page?: number;
   limit?: number;
   search?: string;
   id_periode_pendaftaran?: string;
   sudah_dihubungi?: "IYA" | "TIDAK" | "";
   verifikasi?: "SUDAH" | "BELUM" | "";
   id_program_studi?: string;
   status_akun?: StatusAkun | "";
   tanggal_dari?: string;
   tanggal_sampai?: string;
};

// Data loket ODS harus segar, jadi endpoint di modul ini sengaja tidak memakai cache Redis.

export const bacaQuery = (request: FastifyRequest): { filter: FilterOds; halaman: Halaman } => {
   const q = request.query as QueryOds;
   const take = Number(q.limit) || 25;
   return {
      filter: {
         search: q.search?.trim() || undefined,
         id_periode_pendaftaran: q.id_periode_pendaftaran || undefined,
         sudah_dihubungi: q.sudah_dihubungi || undefined,
         verifikasi: q.verifikasi || undefined,
         id_program_studi: q.id_program_studi ? q.id_program_studi.split(",") : undefined,
         status_akun: q.status_akun || undefined,
         tanggal_dari: q.tanggal_dari || undefined,
         tanggal_sampai: q.tanggal_sampai || undefined,
      },
      halaman: { take, skip: take * (Number(q.page) || 0) },
   };
};

export const getOpsiService: Handler = async (prisma, _request, reply) => reply.send({ success: true, data: await getOpsiRepository(prisma) });

export const getRingkasanService: Handler = async (prisma, request, reply) => {
   const { filter } = bacaQuery(request);
   return reply.send({ success: true, data: await getRingkasanRepository(prisma, filter.id_periode_pendaftaran) });
};

export const eksporPeminatService: Handler = async (prisma, request, reply) => {
   const { filter } = bacaQuery(request);
   const buffer = await eksporPeminat("Calon Peminat", await getBarisEksporPeminatRepository(prisma, filter));
   return reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .header("Content-Disposition", 'attachment; filename="calon-peminat.xlsx"')
      .header("Cache-Control", "private, no-store")
      .send(buffer);
};

export const getPeminatService: Handler = async (prisma, request, reply) => {
   const { filter, halaman } = bacaQuery(request);
   return reply.send({ success: true, ...(await getPeminatRepository(prisma, filter, halaman)) });
};

export const getPendaftarOdsService: Handler = async (prisma, request, reply) => {
   const { filter, halaman } = bacaQuery(request);
   return reply.send({ success: true, ...(await getPendaftarOdsRepository(prisma, { ...filter, sudah_dihubungi: undefined }, halaman)) });
};

export const ubahDihubungiService: Handler = async (prisma, request, reply) => {
   const { id_pendaftar } = request.params as { id_pendaftar: string };
   const { sudah_dihubungi } = request.body as { sudah_dihubungi: "IYA" | "TIDAK" };
   if (!(await ubahDihubungiRepository(prisma, id_pendaftar, sudah_dihubungi))) {
      return reply.status(404).send({ success: false, message: "Data pendaftar ODS tidak ditemukan." });
   }
   // Tanda dihubungi juga tampil di halaman kelengkapan syarat.
   await forgetByPattern(POLA_CACHE_KELENGKAPAN);
   return reply.send({ success: true, message: sudah_dihubungi === "IYA" ? "Ditandai sudah dihubungi." : "Tanda sudah dihubungi dihapus." });
};

export const getPesertaSeleksiService: Handler = async (prisma, request, reply) => {
   const { filter, halaman } = bacaQuery(request);
   return reply.send({ success: true, ...(await getPesertaSeleksiRepository(prisma, { ...filter, sudah_dihubungi: undefined }, halaman)) });
};

export const getDaftarUlangOdsService: Handler = async (prisma, request, reply) => {
   const { filter, halaman } = bacaQuery(request);
   return reply.send({ success: true, ...(await getDaftarUlangOdsRepository(prisma, { ...filter, sudah_dihubungi: undefined }, halaman)) });
};
