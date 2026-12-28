import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { querystring } from "../../../common/querystring";
import { sanitizeString } from "../../../common/helper";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import {
   cariInstansiRepository,
   cariMahasiswaRepository,
   createPembimbingRepository,
   createPesertaRepository,
   createRepository,
   createRincianKegiatanRepository,
   deletePembimbingRepository,
   deletePesertaRepository,
   deleteRepository,
   deleteRincianKegiatanRepository,
   getAllRepository,
   getDaftarPembimbingRepository,
   getDaftarPesertaRepository,
   getDetailPembimbingRepository,
   getDetailPesertaRepository,
   getDetailRepository,
   getDetailRincianKegiatanRepository,
   getOptionsFormsPembimbingRepository,
   getOptionsFormsRepository,
   getOptionsFormsRincianKegiatanRepository,
   getOptionsRepository,
   getOptionsSebaranProdiRepository,
   getRincianKegiatanRepository,
   getSebaranProdiRepository,
   submitSebaranProdiRepository,
   updatePembimbingRepository,
   updatePesertaRepository,
   updateRepository,
   updateRincianKegiatanRepository,
} from "./repository";
import { FilterParams, FilterParamsPeserta, RincianKegiatanService } from "./schema";
import { KegiatanPendukungPayload } from "../../../../types/kegiatan_pendukung";
import { SebaranKegiatanPendukungPayload } from "../../../../types/sebaran_kegiatan_pendukung";
import { DateHelper } from "../../../common/date";
import { PesertaKegiatanPendukungPayload } from "../../../../types/peserta_kegiatan_pendukung";
import { BelumSudah } from "../../../../types/belum_sudah";
import { IyaTidak } from "../../../../types/iya_tidak";
import { PembimbingKegiatanPendukungPayload } from "../../../../types/pembimbing_kegiatan_pendukung";
import { RincianKegiatanPendukungPayload } from "../../../../types/rincian_kegiatan_pendukung";
import { encode } from "html-entities";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & FilterParams;

   const take = Number(query.limit);
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
      search: sanitizeString(query.search) ?? "",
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

export const getOptionsFormsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as KegiatanPendukungPayload;

   await createRepository(prisma, {
      id_program_studi: body.id_program_studi,
      id_periode: Number(body.id_periode),
      id_jenis_kegiatan_pendukung: body.id_jenis_kegiatan_pendukung,
      nama: sanitizeString(body.nama) ?? "",
      nama_en: sanitizeString(body.nama_en) ?? "",
      kelompok: sanitizeString(body.kelompok) ?? "",
      id_instansi: (Number(body.id_instansi) || null) ?? null,
      tanggal_mulai: body.tanggal_mulai ? new Date(body.tanggal_mulai) : undefined,
      tanggal_selesai: body.tanggal_selesai ? new Date(body.tanggal_selesai) : undefined,
      nomor_sk: sanitizeString(body.nomor_sk) ?? "",
      tanggal_sk: body.tanggal_sk ? new Date(body.tanggal_sk) : undefined,
      user_modified: username,
   } as KegiatanPendukungPayload);

   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kegiatan_pendukung: string };
   const username = request.user?.preferred_username;
   const body = request.body as KegiatanPendukungPayload;

   await updateRepository(prisma, params.id_kegiatan_pendukung, {
      id_program_studi: body.id_program_studi,
      id_periode: Number(body.id_periode),
      id_jenis_kegiatan_pendukung: body.id_jenis_kegiatan_pendukung,
      nama: sanitizeString(body.nama) ?? "",
      nama_en: sanitizeString(body.nama_en) ?? "",
      kelompok: sanitizeString(body.kelompok) ?? "",
      id_instansi: (Number(body.id_instansi) || null) ?? null,
      tanggal_mulai: body.tanggal_mulai ? new Date(body.tanggal_mulai) : undefined,
      tanggal_selesai: body.tanggal_selesai ? new Date(body.tanggal_selesai) : undefined,
      nomor_sk: sanitizeString(body.nomor_sk) ?? "",
      tanggal_sk: body.tanggal_sk ? new Date(body.tanggal_sk) : undefined,
      user_modified: username,
   } as KegiatanPendukungPayload);

   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kegiatan_pendukung: string };

   await deleteRepository(prisma, params.id_kegiatan_pendukung);

   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const cariInstansiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { search: string };

   const data = await cariInstansiRepository(prisma, sanitizeString(query.search) ?? "");

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kegiatan_pendukung: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_kegiatan_pendukung),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsSebaranProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsSebaranProdiRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitSebaranProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as {
      id_kegiatan_pendukung: string;
      sebaran_kegiatan_pendukung: Array<SebaranKegiatanPendukungPayload & { checked: boolean }>;
   };

   const payload: SebaranKegiatanPendukungPayload[] = [];

   for (const item of body.sebaran_kegiatan_pendukung?.filter((e) => e.checked === true)) {
      payload.push({
         id_kegiatan_pendukung: body.id_kegiatan_pendukung,
         id_program_studi: item.id_program_studi,
         user_modified: username,
         create_at: DateHelper.now(),
      });
   }

   await submitSebaranProdiRepository(prisma, body.id_kegiatan_pendukung, payload);
   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getSebaranProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_kegiatan_pendukung: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getSebaranProdiRepository(prisma, query.id_kegiatan_pendukung),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDaftarPesertaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & FilterParamsPeserta;

   const take = Number(query.limit);
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDaftarPesertaRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const cariMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { search: string };

   const data = await cariMahasiswaRepository(prisma, query.search);

   return reply.send({
      success: true,
      data,
   });
};

export const createPesertaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as PesertaKegiatanPendukungPayload;
   const username = request.user?.preferred_username;

   await createPesertaRepository(prisma, {
      id_kegiatan_pendukung: body.id_kegiatan_pendukung,
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      sudah_isi_nilai: body.sudah_isi_nilai as BelumSudah,
      apakah_ketua: body.apakah_ketua as IyaTidak,
      user_modified: username,
   } as PesertaKegiatanPendukungPayload);

   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updatePesertaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_peserta_kegiatan_pendukung: string };
   const body = request.body as PesertaKegiatanPendukungPayload;
   const username = request.user?.preferred_username;

   await updatePesertaRepository(prisma, params.id_peserta_kegiatan_pendukung, {
      id_kegiatan_pendukung: body.id_kegiatan_pendukung,
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      sudah_isi_nilai: body.sudah_isi_nilai as BelumSudah,
      apakah_ketua: body.apakah_ketua as IyaTidak,
      user_modified: username,
   } as PesertaKegiatanPendukungPayload);

   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deletePesertaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_peserta_kegiatan_pendukung: string };

   await deletePesertaRepository(prisma, params.id_peserta_kegiatan_pendukung);
   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailPesertaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_peserta_kegiatan_pendukung: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailPesertaRepository(prisma, params.id_peserta_kegiatan_pendukung),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsFormsPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsPembimbingRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as PembimbingKegiatanPendukungPayload;

   await createPembimbingRepository(prisma, {
      id_kegiatan_pendukung: body.id_kegiatan_pendukung,
      id_jenis_pembimbing: body.id_jenis_pembimbing,
      nip_pembimbing: sanitizeString(body.nip_pembimbing) ?? "",
      nama_pembimbing: sanitizeString(body.nama_pembimbing) ?? "",
      no_telepon: sanitizeString(body.no_telepon) ?? "",
      email: sanitizeString(body.email) ?? "",
      pembimbing_ke: body.pembimbing_ke,
      user_modified: username,
   } as PembimbingKegiatanPendukungPayload);

   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updatePembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pembimbing_kegiatan_pendukung: string };
   const username = request.user?.preferred_username;
   const body = request.body as PembimbingKegiatanPendukungPayload;

   await updatePembimbingRepository(prisma, params.id_pembimbing_kegiatan_pendukung, {
      id_kegiatan_pendukung: body.id_kegiatan_pendukung,
      id_jenis_pembimbing: body.id_jenis_pembimbing,
      nip_pembimbing: sanitizeString(body.nip_pembimbing) ?? "",
      nama_pembimbing: sanitizeString(body.nama_pembimbing) ?? "",
      no_telepon: sanitizeString(body.no_telepon) ?? "",
      email: sanitizeString(body.email) ?? "",
      pembimbing_ke: body.pembimbing_ke,
      user_modified: username,
   } as PembimbingKegiatanPendukungPayload);

   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getDaftarPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_kegiatan_pendukung: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDaftarPembimbingRepository(prisma, query.id_kegiatan_pendukung),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const deletePembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pembimbing_kegiatan_pendukung: string };

   await deletePembimbingRepository(prisma, params.id_pembimbing_kegiatan_pendukung);
   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pembimbing_kegiatan_pendukung: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailPembimbingRepository(prisma, params.id_pembimbing_kegiatan_pendukung),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getRincianKegiatanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as RincianKegiatanService;

   const take = Number(query.limit);
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getRincianKegiatanRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailRincianKegiatanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_rincian_kegiatan_pendukung: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRincianKegiatanRepository(prisma, params.id_rincian_kegiatan_pendukung),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createRincianKegiatanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as RincianKegiatanPendukungPayload;

   await createRincianKegiatanRepository(prisma, {
      id_kegiatan_pendukung: body.id_kegiatan_pendukung,
      tanggal_kegiatan: body.tanggal_kegiatan ? new Date(body.tanggal_kegiatan) : undefined,
      id_pembimbing_kegiatan_pendukung: body.id_pembimbing_kegiatan_pendukung,
      topik: sanitizeString(body.topik) ?? "",
      deskripsi: encode(sanitizeString(body.deskripsi) ?? ""),
      link_pendukung: sanitizeString(body.link_pendukung) ?? "",
      lampiran_pendukung: sanitizeString(body.lampiran_pendukung) ?? "",
      user_modified: username,
   } as RincianKegiatanPendukungPayload);
   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateRincianKegiatanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_rincian_kegiatan_pendukung: string };
   const username = request.user?.preferred_username;
   const body = request.body as RincianKegiatanPendukungPayload;

   await updateRincianKegiatanRepository(prisma, params.id_rincian_kegiatan_pendukung, {
      id_kegiatan_pendukung: body.id_kegiatan_pendukung,
      tanggal_kegiatan: body.tanggal_kegiatan ? new Date(body.tanggal_kegiatan) : undefined,
      id_pembimbing_kegiatan_pendukung: body.id_pembimbing_kegiatan_pendukung,
      topik: sanitizeString(body.topik) ?? "",
      deskripsi: encode(sanitizeString(body.deskripsi) ?? ""),
      link_pendukung: sanitizeString(body.link_pendukung) ?? "",
      lampiran_pendukung: sanitizeString(body.lampiran_pendukung) ?? "",
      user_modified: username,
   } as RincianKegiatanPendukungPayload);
   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteRincianKegiatanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_rincian_kegiatan_pendukung: string };

   await deleteRincianKegiatanRepository(prisma, params.id_rincian_kegiatan_pendukung);
   await forgetByPattern("GET:/perkuliahan/kegiatan-pendukung*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getOptionsFormsRincianKegiatanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_kegiatan_pendukung: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsRincianKegiatanRepository(prisma, query.id_kegiatan_pendukung),
   });

   return reply.send({
      success: true,
      data,
   });
};
