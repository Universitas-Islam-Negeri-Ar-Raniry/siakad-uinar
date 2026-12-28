import { FastifyReply, FastifyRequest } from "fastify";
import {
   checkManajemenCplUnique,
   checkManajemenPLUniqueRepository,
   checkUniqueRepository,
   checkUpdateManajemenCplUnique,
   checkUpdateManajemenPLUniqueRepository,
   createManajemenCPLRepository,
   createManajemenPLRepository,
   createRepository,
   deleteManajemenCPLRepository,
   deleteManajemenPLRepository,
   deleteRepository,
   getAllManajemenCPLRepository,
   getAllManajemenPLRepository,
   getAllRepository,
   getDetailManajemenCPLRepository,
   getDetailManajemenPLRepository,
   getDetailRepository,
   getOptionsManajemenCPLRepository,
   getOptionsRepository,
   updateManajemenCPLRepository,
   updateManajemenPLRepository,
   getAllPemetaanPL_CPLRepository,
   syncPemetaanPLCPLRepository,
   getAllPemetaanCPL_MKRepository,
   getDaftarManajemenCPLRepository,
   getAllManajemenPLByManajemenCapaianRepository,
   syncPemetaanCPL_MKRepository,
} from "./repository";
import { normalizeMultilineText, sanitizeString } from "../../../../common/helper";
import { encode } from "html-entities";
import { querystring } from "../../../../common/querystring";
import { ManajemenCapaianPayload } from "../../../../../types/manajemen_capaian";
import { ManajemenPlPayload } from "../../../../../types/manajemen_pl";
import { ManajemenCplPayload } from "../../../../../types/manajemen_cpl";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { PemetaanCplMkPayload } from "../../../../../types/pemetaan_cpl_mk";
import { GetAllFilter } from "./schema";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as Omit<querystring, "id_program_studi"> & GetAllFilter;

   const take = Number(query.limit);
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
      id_tahun_kurikulum: query.id_tahun_kurikulum || "",
      id_program_studi: sanitizeString(query.id_program_studi) ?? "",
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

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as ManajemenCapaianPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = null;
   let id_manajemen_capaian: string | null = null;

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await checkUniqueRepository(tx, body.id_tahun_kurikulum, body.id_program_studi);

      if (duplicate) {
         validationError = {
            success: false,
            message: "Validasi gagal",
            errors: {
               id_tahun_kurikulum: "Kombinasi tahun kurikulum dan program studi sudah terdaftar",
            },
         };

         return;
      }

      const manajemen_capaian = await createRepository(tx, {
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         id_program_studi: body.id_program_studi,
         create_at: new Date(),
         user_modified: username,
      });

      id_manajemen_capaian = manajemen_capaian.id;
   });

   if (validationError) {
      return reply.status(400).send(validationError);
   }

   if (id_manajemen_capaian === null) {
      return reply.status(500).send({
         success: false,
         message: "Gagal membuat data manajemen capaian.",
      });
   }

   await forgetByPattern("GET:/perkuliahan/kurikulum/manajemen-capaian*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: { id_manajemen_capaian, redirect: true },
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);
   await forgetByPattern("GET:/perkuliahan/kurikulum/manajemen-capaian*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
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

export const getAllManajemenPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_manajemen_capaian: string; id_tahun_kurikulum: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllManajemenPLRepository(prisma, query.id_manajemen_capaian, query.id_tahun_kurikulum),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getAllManajemenCPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_manajemen_capaian: string; id_tahun_kurikulum: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllManajemenCPLRepository(prisma, query.id_manajemen_capaian, query.id_tahun_kurikulum),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const createManajemenPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as ManajemenPlPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx) => {
      const duplicate = await checkManajemenPLUniqueRepository(
         tx as PrismaClient,
         body.id_manajemen_capaian,
         sanitizeString(body.kode) ?? "",
      );

      if (duplicate) {
         validationError = {
            success: false,
            message: "Validasi gagal",
            errors: {
               kode: "Kode sudah terdaftar",
            },
         };

         return;
      }

      await createManajemenPLRepository(tx, {
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         id_manajemen_capaian: body.id_manajemen_capaian,
         kode: sanitizeString(body.kode) ?? "",
         profil_lulusan: encode(normalizeMultilineText(sanitizeString(body.profil_lulusan))),
         deskripsi: encode(normalizeMultilineText(sanitizeString(body.deskripsi))),
         deskripsi_en: encode(normalizeMultilineText(sanitizeString(body.deskripsi_en))),
         profesi_lulusan: encode(normalizeMultilineText(sanitizeString(body.profesi_lulusan))),
         create_at: new Date(),
         user_modified: username,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/kurikulum/manajemen-capaian*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateManajemenPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_manajemen_pl: string };
   const body = request.body as ManajemenPlPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = null;

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await checkUpdateManajemenPLUniqueRepository(
         tx,
         params.id_manajemen_pl,
         body.id_manajemen_capaian,
         sanitizeString(body.kode) ?? "",
      );

      if (duplicate) {
         validationError = {
            success: false,
            message: "Validasi gagal",
            errors: {
               kode: "Kode sudah terdaftar",
            },
         };

         return;
      }

      await updateManajemenPLRepository(tx, params.id_manajemen_pl, body.id_manajemen_capaian, {
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         id_manajemen_capaian: body.id_manajemen_capaian,
         kode: sanitizeString(body.kode) ?? "",
         profil_lulusan: encode(normalizeMultilineText(sanitizeString(body.profil_lulusan))),
         deskripsi: encode(normalizeMultilineText(sanitizeString(body.deskripsi))),
         deskripsi_en: encode(normalizeMultilineText(sanitizeString(body.deskripsi_en))),
         profesi_lulusan: encode(normalizeMultilineText(sanitizeString(body.profesi_lulusan))),
         update_at: new Date(),
         user_modified: username,
      });
   });

   if (validationError) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/kurikulum/manajemen-capaian*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteManajemenPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_manajemen_pl: string };

   await deleteManajemenPLRepository(prisma, params.id_manajemen_pl);
   await forgetByPattern("GET:/perkuliahan/kurikulum/manajemen-capaian*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailManajemenPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_manajemen_pl: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailManajemenPLRepository(prisma, params.id_manajemen_pl),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsManajemenCPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsManajemenCPLRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createManajemenCPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as ManajemenCplPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = null;

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await checkManajemenCplUnique(tx, body.id_manajemen_capaian, sanitizeString(body.kode) ?? "");

      if (duplicate) {
         validationError = {
            success: false,
            message: "Validasi gagal",
            errors: {
               kode: "Kode sudah terdaftar",
            },
         };

         return;
      }

      await createManajemenCPLRepository(tx, {
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         id_manajemen_capaian: body.id_manajemen_capaian,
         kode: sanitizeString(body.kode) ?? "",
         deskripsi: encode(sanitizeString(body.deskripsi)),
         deskripsi_en: encode(sanitizeString(body.deskripsi_en)),
         target: body.target,
         id_kategori_cpl: body.id_kategori_cpl,
         create_at: new Date(),
         user_modified: username,
      });
   });

   if (validationError) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/kurikulum/manajemen-capaian*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateManajemenCPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as ManajemenCplPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = null;

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await checkUpdateManajemenCplUnique(tx, params.id, body.id_manajemen_capaian, sanitizeString(body.kode) ?? "");

      if (duplicate) {
         validationError = {
            success: false,
            message: "Validasi gagal",
            errors: {
               kode: "Kode sudah terdaftar",
            },
         };

         return;
      }

      await updateManajemenCPLRepository(tx, body.id_manajemen_capaian, params.id, {
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         id_manajemen_capaian: body.id_manajemen_capaian,
         kode: sanitizeString(body.kode) ?? "",
         deskripsi: encode(sanitizeString(body.deskripsi)),
         deskripsi_en: encode(sanitizeString(body.deskripsi_en)),
         target: body.target,
         id_kategori_cpl: body.id_kategori_cpl,
         update_at: new Date(),
         user_modified: username,
      });
   });

   if (validationError) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/kurikulum/manajemen-capaian*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteManajemenCPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteManajemenCPLRepository(prisma, params.id);
   await forgetByPattern("GET:/perkuliahan/kurikulum/manajemen-capaian*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailManajemenCPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailManajemenCPLRepository(prisma, params.id),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getAllPemetaanPL_CPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_manajemen_capaian: string; id_tahun_kurikulum: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllPemetaanPL_CPLRepository(prisma, query.id_manajemen_capaian, query.id_tahun_kurikulum),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const savePemetaanPL_CPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as {
      id_manajemen_capaian: string;
      id_tahun_kurikulum: string;
      pemetaan_pl_cpl: Record<string, Record<string, boolean>>;
   };
   const username = request.user?.preferred_username;

   const result = await prisma.$transaction(async (tx) => {
      const [manajemenCPL, manajemenPL] = await Promise.all([
         getDaftarManajemenCPLRepository(tx as PrismaClient, body.id_manajemen_capaian),
         getAllManajemenPLByManajemenCapaianRepository(tx as PrismaClient, body.id_manajemen_capaian),
      ]);

      if (manajemenPL.length === 0 || manajemenCPL.length === 0) {
         return null;
      }

      const payload = Object.entries(body.pemetaan_pl_cpl).flatMap(([idPL, selectedCPL]) => {
         const pl = manajemenPL.find((item) => item.id === idPL);
         if (!pl) {
            return [];
         }
         const selectedIds = Object.keys(selectedCPL).filter((key) => selectedCPL[key]);
         const nilai = selectedIds.length > 0 ? Number((100 / selectedIds.length).toFixed(2)) : 0;
         return manajemenCPL.map((cpl) => ({
            id_manajemen_capaian: body.id_manajemen_capaian,
            id_manajemen_pl: pl.id,
            id_manajemen_cpl: cpl.id,
            nilai: selectedIds.includes(cpl.id) ? nilai : 0,
            id_tahun_kurikulum: body.id_tahun_kurikulum,
            user_modified: username,
         }));
      });

      await syncPemetaanPLCPLRepository(tx as PrismaClient, payload);

      return true;
   });

   if (result === null) {
      return reply.status(400).send({
         success: false,
         message: "Data PL atau CPL tidak ditemukan untuk manajemen capaian ini.",
      });
   }

   await forgetByPattern("GET:/perkuliahan/kurikulum/manajemen-capaian*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getAllPemetaanCPL_MKService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_program_studi: string; id_tahun_kurikulum: string; id_manajemen_capaian: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () =>
         await getAllPemetaanCPL_MKRepository(prisma, query.id_tahun_kurikulum, query.id_program_studi, query.id_manajemen_capaian),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const updatePemetaanCPL_MKService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as {
      id_manajemen_capaian: string;
      id_tahun_kurikulum: string;
      pemetaan_cpl_mk: {
         id_matakuliah: string;
         semester: number;
         kode_mk: string;
         nama_mk: string;
         sks_mk: number;
         pemetaan: {
            id_manajemen_capaian: string;
            id_matakuliah: string;
            id_manajemen_cpl: string;
            id_tahun_kurikulum: string;
            is_digunakan: IyaTidak;
         }[];
      }[];
   };
   const username = request.user?.preferred_username;

   const payload: PemetaanCplMkPayload[] = body.pemetaan_cpl_mk.flatMap((pcm) =>
      pcm.pemetaan.map((p) => ({
         id_manajemen_capaian: p.id_manajemen_capaian,
         id_matakuliah: p.id_matakuliah,
         id_manajemen_cpl: p.id_manajemen_cpl,
         user_modified: username,
         id_tahun_kurikulum: p.id_tahun_kurikulum,
         is_digunakan: p.is_digunakan as IyaTidak,
      })),
   );

   await syncPemetaanCPL_MKRepository(prisma, payload);
   await forgetByPattern("GET:/perkuliahan/kurikulum/manajemen-capaian*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};
