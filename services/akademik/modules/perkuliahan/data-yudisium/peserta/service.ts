import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   cariMahasiswaRepository,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDaftarPredikatKelulusanRepository,
   getDetailRepository,
   getDetailRiwayatPendidikanMahasiswaRepository,
   getOptionsRepository,
   getPeriodeYudisiumRepository,
   updateRepository,
} from "./repository";
import { PesertaYudisiumPayload } from "../../../../../types/peserta_yudisium";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit);
   const filter = {
      take,
      skip: take * Number(query.page),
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

export const cariMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit);
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
   };

   const results = await cariMahasiswaRepository(prisma, filter);

   const IDSemester = results[0]?.status_semester?.[0]?.id_semester;
   const IDProdi = results[0]?.id_prodi;

   if (IDSemester && IDProdi) {
      const periode_yudisium = await getPeriodeYudisiumRepository(prisma, { id_semester: Number(IDSemester), id_prodi: IDProdi });

      return reply.send({
         success: true,
         data: results.map((item) => ({ ...item, periode_yudisium })),
      });
   } else {
      return reply.status(500).send({
         success: false,
         message: "Periode yudisium belum dibuat.",
      });
   }
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as PesertaYudisiumPayload;

   const detailRiwayatPendidikan = await getDetailRiwayatPendidikanMahasiswaRepository(prisma, body.id_riwayat_pendidikan);

   const daftarPredikat = await getDaftarPredikatKelulusanRepository(prisma, {
      id_program_studi: detailRiwayatPendidikan?.id_prodi ?? "",
      id_tahun_kurikulum: detailRiwayatPendidikan?.id_tahun_kurikulum,
   });

   const predikat =
      daftarPredikat?.predikat_kelulusan.find(
         (item) => Number(body.ipk) >= Number(item.ipk_minimal) && Number(body.ipk) <= Number(item.ipk_maksimal),
      ) ?? null;

   const id_predikat_kelulusan = predikat ? Number(predikat?.id) : null;

   await createRepository(prisma, {
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      id_periode_yudisium: body.id_periode_yudisium,
      tanggal_keluar: body.tanggal_keluar ? new Date(body.tanggal_keluar) : null,
      tanggal_sk_yudisium: body.tanggal_sk_yudisium ? new Date(body.tanggal_sk_yudisium) : null,
      nomor_sk_yudisium: sanitizeString(body.nomor_sk_yudisium) ?? "",
      tanggal_ijazah: body.tanggal_ijazah ? new Date(body.tanggal_ijazah) : null,
      nomor_ijazah_pt: sanitizeString(body.nomor_ijazah_pt) ?? "",
      tanggal_transkrip: body.tanggal_transkrip ? new Date(body.tanggal_transkrip) : null,
      nomor_transkrip: sanitizeString(body.nomor_transkrip) ?? "",
      nomor_skpi: sanitizeString(body.nomor_skpi) ?? "",
      tanggal_skpi: body.tanggal_skpi ? new Date(body.tanggal_skpi) : null,
      nomor_ijazah_nasional: sanitizeString(body.nomor_ijazah_nasional) ?? "",
      nirl: sanitizeString(body.nirl) ?? "",
      user_modified: username,
      id_predikat_kelulusan,
      ipk: Number(body.ipk),
   } as PesertaYudisiumPayload);

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as PesertaYudisiumPayload;
   const params = request.params as { id_peserta_yudisium: string };

   const detailRiwayatPendidikan = await getDetailRiwayatPendidikanMahasiswaRepository(prisma, body.id_riwayat_pendidikan);

   const daftarPredikat = await getDaftarPredikatKelulusanRepository(prisma, {
      id_program_studi: detailRiwayatPendidikan?.id_prodi ?? "",
      id_tahun_kurikulum: detailRiwayatPendidikan?.id_tahun_kurikulum,
   });

   const predikat =
      daftarPredikat?.predikat_kelulusan.find(
         (item) => Number(body.ipk) >= Number(item.ipk_minimal) && Number(body.ipk) <= Number(item.ipk_maksimal),
      ) ?? null;

   const id_predikat_kelulusan = predikat ? Number(predikat?.id) : null;

   await updateRepository(prisma, params.id_peserta_yudisium, {
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      id_periode_yudisium: body.id_periode_yudisium,
      tanggal_keluar: body.tanggal_keluar ? new Date(body.tanggal_keluar) : null,
      tanggal_sk_yudisium: body.tanggal_sk_yudisium ? new Date(body.tanggal_sk_yudisium) : null,
      nomor_sk_yudisium: sanitizeString(body.nomor_sk_yudisium) ?? "",
      tanggal_ijazah: body.tanggal_ijazah ? new Date(body.tanggal_ijazah) : null,
      nomor_ijazah_pt: sanitizeString(body.nomor_ijazah_pt) ?? "",
      tanggal_transkrip: body.tanggal_transkrip ? new Date(body.tanggal_transkrip) : null,
      nomor_transkrip: sanitizeString(body.nomor_transkrip) ?? "",
      nomor_skpi: sanitizeString(body.nomor_skpi) ?? "",
      tanggal_skpi: body.tanggal_skpi ? new Date(body.tanggal_skpi) : null,
      nomor_ijazah_nasional: sanitizeString(body.nomor_ijazah_nasional) ?? "",
      nirl: sanitizeString(body.nirl) ?? "",
      user_modified: username,
      id_predikat_kelulusan,
      ipk: Number(body.ipk),
   } as PesertaYudisiumPayload);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_peserta_yudisium: string };

   await deleteRepository(prisma, params.id_peserta_yudisium);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_peserta_yudisium: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_peserta_yudisium),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};
