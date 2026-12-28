import type { FastifyReply, FastifyRequest } from "fastify";
import type { PrismaClient } from "../../../../generated/prisma/client";
import { buatKunci } from "../../../lib/api-kunci";
import type { querystring } from "../../common/schema";
import { akhirHariWib, MAKS_KUNCI_AKTIF, periksaKedaluwarsa } from "./aturan";
import { bacaKunciEnkripsi, dekripsiKunci, enkripsiKunci } from "./enkripsi";
import {
   cabutKunciRepository,
   checkDuplicateNamaRepository,
   createKunciRepository,
   createRepository,
   getAllRepository,
   getByIdRepository,
   getKunciTerenkripsiRepository,
   getLogAksesRepository,
   updateRepository,
   updateStatusRepository,
} from "./repository";
import type { AplikasiInternalBody, KunciBody } from "./schema";

// Modul ini tidak memakai cache Redis, supaya status key yang tampil selalu terbaru.

const gagalValidasi = (reply: FastifyReply, errors: Record<string, string>, message = "Validasi gagal") =>
   reply.status(400).send({ success: false, message, errors });

const tidakDitemukan = (reply: FastifyReply, message = "Aplikasi tidak ditemukan") => reply.status(404).send({ success: false, message });

const layananBelumSiap = (reply: FastifyReply, message: string) => reply.status(503).send({ success: false, message });

const enkripsiBelumDiatur = "KUNCI_ENKRIPSI_API belum diatur dengan benar di server. Hubungi pengelola server.";

const namaDipakai = { nama: "Nama aplikasi sudah terdaftar" };

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;
   const take = Number(query.limit) || 25;

   return reply.send({ success: true, ...(await getAllRepository(prisma, take, take * Number(query.page))) });
};

export const getByIdService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id } = request.params as { id: string };
   const data = await getByIdRepository(prisma, id);

   if (!data) return tidakDitemukan(reply);

   const api_kunci = data.api_kunci.map(({ kunci_terenkripsi, ...kunci }) => ({ ...kunci, bisa_dilihat: Boolean(kunci_terenkripsi) }));

   return reply.send({ success: true, data: { ...data, api_kunci } });
};

export const getLogAksesService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id } = request.params as { id: string };
   const query = request.query as querystring;
   const take = Number(query.limit) || 25;

   return reply.send({ success: true, ...(await getLogAksesRepository(prisma, id, take, take * Number(query.page))) });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as AplikasiInternalBody;

   if ((await checkDuplicateNamaRepository(prisma, body.nama)) > 0) return gagalValidasi(reply, namaDipakai);

   await createRepository(prisma, body, request.user?.preferred_username);

   return reply.send({ success: true, message: "Data berhasil ditambahkan." });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id } = request.params as { id: string };
   const body = request.body as AplikasiInternalBody;

   if ((await checkDuplicateNamaRepository(prisma, body.nama, id)) > 0) return gagalValidasi(reply, namaDipakai);

   const jumlah = await updateRepository(prisma, id, body, request.user?.preferred_username);

   return jumlah > 0 ? reply.send({ success: true, message: "Data berhasil diperbarui." }) : tidakDitemukan(reply);
};

export const updateStatusService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id } = request.params as { id: string };
   const { aktif } = request.body as { aktif: "IYA" | "TIDAK" };
   const jumlah = await updateStatusRepository(prisma, id, aktif, request.user?.preferred_username);

   return jumlah > 0 ? reply.send({ success: true, message: "Status berhasil diperbarui." }) : tidakDitemukan(reply);
};

export const createKunciService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id } = request.params as { id: string };
   const body = request.body as KunciBody;
   // Skema menjamin tanggal terisi bila tanpa_batas tidak diminta.
   const tanggal = body.tanpa_batas ? null : (body.kedaluwarsa_pada as string);
   const galatTanggal = tanggal === null ? null : periksaKedaluwarsa(tanggal, new Date());

   if (galatTanggal) return gagalValidasi(reply, { kedaluwarsa_pada: galatTanggal });

   const rahasia = bacaKunciEnkripsi();

   if (!rahasia) return layananBelumSiap(reply, enkripsiBelumDiatur);

   const { kunci, awalan, hash } = buatKunci();
   const kedaluwarsa_pada = tanggal === null ? null : akhirHariWib(tanggal);
   const hasil = await createKunciRepository(
      prisma,
      id,
      {
         awalan,
         hash,
         kunci_terenkripsi: enkripsiKunci(kunci, awalan, rahasia),
         kedaluwarsa_pada,
         user_modified: request.user?.preferred_username,
      },
      MAKS_KUNCI_AKTIF,
   );

   if (hasil === "TIDAK_ADA") return tidakDitemukan(reply);
   if (hasil === "PENUH") return gagalValidasi(reply, {}, "Maksimal dua key aktif. Cabut salah satu key terlebih dahulu.");

   return reply.header("Cache-Control", "no-store").send({
      success: true,
      message: "Key berhasil dibuat.",
      data: { kunci, awalan, kedaluwarsa_pada: kedaluwarsa_pada?.toISOString() ?? null },
   });
};

export const lihatKunciService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id, id_kunci } = request.params as { id: string; id_kunci: string };
   const baris = await getKunciTerenkripsiRepository(prisma, id, id_kunci);

   if (!baris?.kunci_terenkripsi) return tidakDitemukan(reply, "Key tidak ditemukan atau tidak bisa ditampilkan");

   const rahasia = bacaKunciEnkripsi();

   if (!rahasia) return layananBelumSiap(reply, enkripsiBelumDiatur);

   const kunci = dekripsiKunci(baris.kunci_terenkripsi, baris.awalan, rahasia);

   if (!kunci) return layananBelumSiap(reply, "Key tidak bisa dibuka karena kunci enkripsi server berbeda. Buat key baru.");

   request.log.info({ pengguna: request.user?.preferred_username, awalan: baris.awalan }, "API key dilihat");

   return reply.header("Cache-Control", "no-store").send({ success: true, data: { kunci } });
};

export const cabutKunciService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id, id_kunci } = request.params as { id: string; id_kunci: string };
   const ada = await cabutKunciRepository(prisma, id, id_kunci, request.user?.preferred_username);

   return ada ? reply.send({ success: true, message: "Key berhasil dicabut." }) : tidakDitemukan(reply, "Key tidak ditemukan");
};
