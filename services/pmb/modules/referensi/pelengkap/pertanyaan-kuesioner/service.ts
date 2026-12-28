import { FastifyReply, FastifyRequest } from "fastify";
import { pilihanPindahTerkunci } from "../../../daftar-ulang/aturan";
import { kuesionerDijawab, PESAN_KUESIONER_DIJAWAB, pilihanDijawab } from "../../../daftar-ulang/guard";
import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { KuesionerPmbPayload } from "../../../../../types/kuesioner_pmb";
import type { IyaTidak } from "../../../../../types/iya_tidak";
import { jenis_pertanyaan_pmb } from "../../../../../types/jenis_pertanyaan_pmb";
import { PilihanJawabanKuesionerPmbPayload } from "../../../../../types/pilihan_jawaban_kuesioner_pmb";
import {
   countPilihanJawabanRepository,
   createPilihanJawabanRepository,
   createRepository,
   deletePilihanJawabanRepository,
   deleteRepository,
   getAllPilihanJawabanRepository,
   getAllRepository,
   getDetailPilihanJawabanRepository,
   getDetailRepository,
   getJenisPertanyaanRepository,
   updatePilihanJawabanRepository,
   updateRepository,
} from "./repository";

type KuesionerPmbBody = Pick<KuesionerPmbPayload, "kode" | "pertanyaan" | "jenis_pertanyaan" | "poin_pertanyaan" | "poin_jawaban"> & {
   wajib: IyaTidak;
};

const toPayload = (body: KuesionerPmbBody, username: string | undefined) => ({
   kode: body.kode.trim(),
   pertanyaan: body.pertanyaan.trim(),
   jenis_pertanyaan: body.jenis_pertanyaan,
   poin_pertanyaan: body.poin_pertanyaan ?? null,
   poin_jawaban: body.poin_jawaban ?? null,
   wajib: body.wajib,
   user_modified: username,
});

/** Poin jawaban hanya berlaku untuk pertanyaan terbuka. Mengembalikan respons 400 jika aturan dilanggar. */
const validateBody = (body: KuesionerPmbBody, reply: FastifyReply) => {
   if (body.jenis_pertanyaan !== jenis_pertanyaan_pmb.pertanyaan_terbuka && body.poin_jawaban != null) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { poin_jawaban: "Poin jawaban hanya boleh diisi untuk jenis Pertanyaan Terbuka." },
      });
   }

   return null;
};

const notFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data pertanyaan kuesioner tidak ditemukan.",
   });

/**
 * Mengubah pelanggaran unique `kode` (P2002) menjadi respons 409.
 * Error lain dilempar ulang ke error handler global.
 */
const handleConflict = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return reply.status(409).send({
         success: false,
         message: "Kode pertanyaan kuesioner sudah digunakan.",
      });
   }

   throw error;
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      take,
      skip: take * (Number(query.page) || 0),
      search: query.search?.trim() || undefined,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as KuesionerPmbBody;

   const invalid = validateBody(body, reply);
   if (invalid) return invalid;

   try {
      await createRepository(prisma, toPayload(body, request.user?.preferred_username));
   } catch (error) {
      return handleConflict(error, reply);
   }

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pertanyaan_kuesioner: string };
   const body = request.body as KuesionerPmbBody;

   const invalid = validateBody(body, reply);
   if (invalid) return invalid;

   if (await kuesionerDijawab(prisma, params.id_pertanyaan_kuesioner)) {
      const lama = await prisma.kuesioner_pmb.findUnique({ where: { id: params.id_pertanyaan_kuesioner }, select: { jenis_pertanyaan: true } });
      if (lama && lama.jenis_pertanyaan !== body.jenis_pertanyaan) {
         return reply.status(409).send({ success: false, message: "Jenis pertanyaan tidak dapat diubah karena sudah dijawab pendaftar." });
      }
   }

   // Pertanyaan terbuka tidak memakai pilihan jawaban, jadi tidak boleh diubah ke jenis itu selama pilihannya masih ada.
   if (body.jenis_pertanyaan === jenis_pertanyaan_pmb.pertanyaan_terbuka) {
      const totalPilihan = await countPilihanJawabanRepository(prisma, params.id_pertanyaan_kuesioner);

      if (totalPilihan > 0) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { jenis_pertanyaan: "Hapus pilihan jawaban terlebih dahulu sebelum mengubah ke Pertanyaan Terbuka." },
         });
      }
   }

   let updated: number;

   try {
      updated = await updateRepository(prisma, params.id_pertanyaan_kuesioner, toPayload(body, request.user?.preferred_username));
   } catch (error) {
      return handleConflict(error, reply);
   }

   if (updated === 0) return notFound(reply);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pertanyaan_kuesioner: string };

   if (await kuesionerDijawab(prisma, params.id_pertanyaan_kuesioner)) {
      return reply.status(409).send({ success: false, message: PESAN_KUESIONER_DIJAWAB });
   }

   let deleted: number;

   try {
      deleted = await deleteRepository(prisma, params.id_pertanyaan_kuesioner);
   } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
         return reply.status(409).send({
            success: false,
            message: "Pertanyaan kuesioner masih memiliki pilihan jawaban sehingga tidak dapat dihapus.",
         });
      }

      throw error;
   }

   if (deleted === 0) return notFound(reply);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pertanyaan_kuesioner: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_pertanyaan_kuesioner),
   });

   return reply.send({
      success: true,
      data,
   });
};

/*
|--------------------------------------------------------------------------
| PILIHAN JAWABAN
|--------------------------------------------------------------------------
*/

type PilihanJawabanBody = Pick<PilihanJawabanKuesionerPmbPayload, "id_kuesioner_pmb" | "kode" | "nama" | "poin">;

const toPilihanJawabanPayload = (body: PilihanJawabanBody, username: string | undefined) => ({
   id_kuesioner_pmb: body.id_kuesioner_pmb,
   kode: body.kode.trim(),
   nama: body.nama.trim(),
   poin: body.poin ?? 0,
   user_modified: username,
});

const pilihanJawabanNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data pilihan jawaban tidak ditemukan.",
   });

/**
 * Pertanyaan induk harus ada dan berjenis jawaban tunggal/ganda.
 * Mengembalikan respons error jika aturan dilanggar, atau `null` jika valid.
 */
const validatePertanyaanInduk = async (prisma: PrismaClient, id_kuesioner_pmb: string, reply: FastifyReply) => {
   const pertanyaan = await getJenisPertanyaanRepository(prisma, id_kuesioner_pmb);

   if (!pertanyaan) {
      return reply.status(409).send({
         success: false,
         message: "Pertanyaan kuesioner tidak ditemukan.",
      });
   }

   if (pertanyaan.jenis_pertanyaan === jenis_pertanyaan_pmb.pertanyaan_terbuka) {
      return reply.status(400).send({
         success: false,
         message: "Pertanyaan terbuka tidak memiliki pilihan jawaban.",
      });
   }

   return null;
};

/**
 * Kode kembar dalam satu pertanyaan (P2002) dan pertanyaan induk yang terhapus di sela proses (P2003) menjadi 409.
 * Error lain dilempar ulang ke error handler global.
 */
const handlePilihanJawabanConflict = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
         return reply.status(409).send({
            success: false,
            message: "Kode pilihan jawaban sudah digunakan pada pertanyaan ini.",
         });
      }

      if (error.code === "P2003") {
         return reply.status(409).send({
            success: false,
            message: "Pertanyaan kuesioner tidak ditemukan.",
         });
      }
   }

   throw error;
};

export const getAllPilihanJawabanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_pertanyaan_kuesioner: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllPilihanJawabanRepository(prisma, query.id_pertanyaan_kuesioner),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createPilihanJawabanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as PilihanJawabanBody;

   const invalid = await validatePertanyaanInduk(prisma, body.id_kuesioner_pmb, reply);
   if (invalid) return invalid;

   try {
      await createPilihanJawabanRepository(prisma, toPilihanJawabanPayload(body, request.user?.preferred_username));
   } catch (error) {
      return handlePilihanJawabanConflict(error, reply);
   }

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updatePilihanJawabanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pilihan_jawaban: string };
   const body = request.body as PilihanJawabanBody;

   const invalid = await validatePertanyaanInduk(prisma, body.id_kuesioner_pmb, reply);
   if (invalid) return invalid;

   // Pilihan yang sudah dijawab tetap di pertanyaannya agar jawaban lama tidak hilang dari tampilan.
   const lama = await prisma.pilihan_jawaban_kuesioner_pmb.findUnique({ where: { id: params.id_pilihan_jawaban }, select: { id_kuesioner_pmb: true } });
   if (lama && pilihanPindahTerkunci({ dijawab: await pilihanDijawab(prisma, params.id_pilihan_jawaban), lama: lama.id_kuesioner_pmb, baru: body.id_kuesioner_pmb })) {
      return reply.status(409).send({ success: false, message: "Pilihan jawaban sudah dijawab pendaftar dan tidak dapat dipindah ke pertanyaan lain." });
   }

   let updated: number;

   try {
      updated = await updatePilihanJawabanRepository(
         prisma,
         params.id_pilihan_jawaban,
         toPilihanJawabanPayload(body, request.user?.preferred_username),
      );
   } catch (error) {
      return handlePilihanJawabanConflict(error, reply);
   }

   if (updated === 0) return pilihanJawabanNotFound(reply);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deletePilihanJawabanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pilihan_jawaban: string };

   if (await pilihanDijawab(prisma, params.id_pilihan_jawaban)) {
      return reply.status(409).send({ success: false, message: PESAN_KUESIONER_DIJAWAB });
   }

   // Jawaban bisa masuk di antara pengecekan dan hapus; FK jawaban (P2003) berarti sudah dijawab.
   let deleted: number;
   try {
      deleted = await deletePilihanJawabanRepository(prisma, params.id_pilihan_jawaban);
   } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
         return reply.status(409).send({ success: false, message: PESAN_KUESIONER_DIJAWAB });
      }
      throw error;
   }

   if (deleted === 0) return pilihanJawabanNotFound(reply);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailPilihanJawabanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pilihan_jawaban: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailPilihanJawabanRepository(prisma, params.id_pilihan_jawaban),
   });

   return reply.send({
      success: true,
      data,
   });
};
