import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import {
   getAllRepository,
   getOptionsRepository,
   syncDosenBimbinganRepository,
   syncPembimbingAkademikRepository,
   syncPeriodeBimbinganRepository,
} from "./repository";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { InfoPembimbingAkademikPayload } from "../../../../../types/info_pembimbing_akademik";
import { sanitizeString } from "../../../../common/helper";
import { PembimbingAkademikPayload } from "../../../../../types/pembimbing_akademik";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & { id_periode: number; angkatan: number };

   const filter = {
      take: Number(query.limit),
      skip: Number(query.page) * Number(query.limit),
      id_periode: Number(query?.id_periode),
      search: query.search ?? "",
      angkatan: Number(query.angkatan) ?? 0,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: () => getAllRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: () => getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as InfoPembimbingAkademikPayload & {
      selectedIds: string[];
      id_periode: number;
   };
   const username = request.user?.preferred_username;

   await prisma.$transaction(async (tx) => {
      const IDDosenPembimbing = await syncDosenBimbinganRepository(tx as PrismaClient, {
         nip: sanitizeString(body.nip) ?? "",
         nama: sanitizeString(body.nama?.split(" - ")[1]) ?? "",
         user_modified: username,
      });

      const IDPeriodeBimbingan = await syncPeriodeBimbinganRepository(tx as PrismaClient, {
         id_dosen_pembimbing: IDDosenPembimbing.id,
         id_periode: body.id_periode,
         nomor_sk: sanitizeString(body.nomor_sk) ?? "",
         tanggal_sk: body.tanggal_sk ? new Date(body.tanggal_sk) : undefined,
         user_modified: username,
      });

      const payloadPembimbingAkademik: PembimbingAkademikPayload[] = [];

      for (const id_riwayat_pendidikan of body.selectedIds) {
         payloadPembimbingAkademik.push({
            id_riwayat_pendidikan: id_riwayat_pendidikan,
            id_periode_bimbingan: IDPeriodeBimbingan.id,
            user_modified: username,
         });
      }

      if (payloadPembimbingAkademik.length > 0) {
         await syncPembimbingAkademikRepository(tx as PrismaClient, payloadPembimbingAkademik);
      }
   });

   await forgetByPattern("GET:/perkuliahan/administrasi/pembimbing-akademik*");

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};
