import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { getAllRepository, getDetailRepository, updateRepository } from "./repository";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { AktivitasPrestasi, AktivitasPrestasiPayload } from "../../../../../types/aktivitas_prestasi";
import { StatusValidAktivitas } from "../../../../../types/status_valid_aktivitas";
import { sanitizeString } from "../../../../common/helper";
import { IyaTidak } from "../../../../../types/iya_tidak";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      ...query,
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

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_riwayat_pendidikan: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const { riwayat_pendidikan, aktivitas_prestasi } = await getDetailRepository(prisma, params.id_riwayat_pendidikan);

         const total_poin = (aktivitas_prestasi as unknown as AktivitasPrestasi[]).reduce((total, item) => {
            return total + (item.kelompok_aktivitas_mahasiswa?.poin ?? 0);
         }, 0);
         const total_poin_valid = (aktivitas_prestasi as unknown as AktivitasPrestasi[])
            .filter((e) => e.valid === "VALID")
            .reduce((total, item) => {
               return total + (item.kelompok_aktivitas_mahasiswa?.poin ?? 0);
            }, 0);

         return { riwayat_pendidikan, aktivitas_prestasi, total_poin, total_poin_valid };
      },
   });

   return reply.send({
      success: true,
      data,
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as { aktivitas_prestasi: Array<AktivitasPrestasiPayload & { id: string }> };

   const payload = body.aktivitas_prestasi.map((item) => ({
      id: item.id,
      valid: item.valid as StatusValidAktivitas,
      keterangan: sanitizeString(item.keterangan) ?? "",
      tampil_di_skpi: item.tampil_di_skpi as IyaTidak,
   }));

   await updateRepository(prisma, payload);

   await forgetByPattern("GET:/kemahasiswaan/aktivitas/validasi-aktivitas*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui",
   });
};
