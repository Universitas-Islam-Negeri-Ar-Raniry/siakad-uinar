import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { getAllRepository, getAturanSemesterAktifRepository, getOptionsRepository, submitKonfigurasiRepository } from "./repository";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { KonfigurasiPayload } from "./schema";
import { iya_tidak, IyaTidak } from "../../../../../types/iya_tidak";
import { KonfigurasiSemesterPendekPayload } from "../../../../../types/konfigurasi_semester_pendek";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitKonfigurasiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as KonfigurasiSemesterPendekPayload & {
      konfigurasi: KonfigurasiPayload[];
   };

   const aturan = await getAturanSemesterAktifRepository(prisma);

   const payload = body.konfigurasi.flatMap((fakultas) =>
      fakultas.program_studi
         .filter((prodi) => prodi.checked)
         .map((prodi) => ({
            id_program_studi: prodi.id,
            id_aturan_semester_pendek: Number(aturan?.id_periode),
            buka_sp: body.buka_sp as IyaTidak,
            id_sistem_kuliah: body.buka_sp === iya_tidak.TIDAK ? null : body.id_sistem_kuliah || null,
            tarif: body.buka_sp === iya_tidak.TIDAK ? null : body.tarif,
            user_modified,
         })),
   );

   // The database allows nulls here, but the shared payload type does not.
   await submitKonfigurasiRepository(prisma, payload as KonfigurasiSemesterPendekPayload[]);

   await forgetByPattern("GET:/perkuliahan/semester-pendek/konfigurasi*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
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
