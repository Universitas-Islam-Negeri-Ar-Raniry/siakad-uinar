import type { FastifyPluginAsync } from "fastify";
import type { Lingkup } from "./repository";
import {
   getDashboardService,
   getDetailLulusanService,
   getDetailMahasiswaService,
   getDetailPelaporanService,
   getDetailPenerimaanService,
   getDetailPerkuliahanService,
   getFilterOptionsService,
} from "./service";

const responseBeranda = {
   type: "object",
   required: ["success", "data"],
   properties: {
      success: { type: "boolean" },
      data: { type: "object", additionalProperties: true },
   },
} as const;

const schemaLingkup = {
   tags: ["Beranda"],
   querystring: {
      type: "object",
      required: ["id_periode"],
      properties: {
         id_periode: { type: "integer", minimum: 10000, maximum: 99999 },
         id_fakultas: { type: "string", format: "uuid" },
         id_program_studi: { type: "string", format: "uuid" },
      },
   },
   response: { 200: responseBeranda },
} as const;

const PERIODE_TIDAK_ADA = { success: false, message: "Periode tidak ditemukan" };

export const berandaController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get("/filter-options", { schema: { tags: ["Beranda"], response: { 200: responseBeranda } } }, async () => ({
      success: true,
      data: await getFilterOptionsService(prisma),
   }));

   fastify.get<{ Querystring: Lingkup }>("", { schema: schemaLingkup }, async (request, reply) => {
      const data = await getDashboardService(prisma, request.query);
      if (!data) return reply.status(404).send(PERIODE_TIDAK_ADA);
      return { success: true, data };
   });

   fastify.get<{ Querystring: Lingkup }>("/mahasiswa", { schema: schemaLingkup }, async (request, reply) => {
      const data = await getDetailMahasiswaService(prisma, request.query);
      if (!data) return reply.status(404).send(PERIODE_TIDAK_ADA);
      return { success: true, data };
   });

   fastify.get<{ Querystring: Lingkup }>("/perkuliahan", { schema: schemaLingkup }, async (request, reply) => {
      const data = await getDetailPerkuliahanService(prisma, request.query);
      if (!data) return reply.status(404).send(PERIODE_TIDAK_ADA);
      return { success: true, data };
   });

   fastify.get<{ Querystring: Lingkup }>("/pelaporan", { schema: schemaLingkup }, async (request, reply) => {
      const data = await getDetailPelaporanService(prisma, request.query, request.log);
      if (!data) return reply.status(404).send(PERIODE_TIDAK_ADA);
      return { success: true, data };
   });

   fastify.get<{ Querystring: Lingkup }>("/penerimaan", { schema: schemaLingkup }, async (request, reply) => {
      const data = await getDetailPenerimaanService(prisma, request.query);
      if (!data) return reply.status(404).send(PERIODE_TIDAK_ADA);
      return { success: true, data };
   });

   fastify.get<{ Querystring: Lingkup }>("/lulusan", { schema: schemaLingkup }, async (request, reply) => {
      const data = await getDetailLulusanService(prisma, request.query);
      if (!data) return reply.status(404).send(PERIODE_TIDAK_ADA);
      return { success: true, data };
   });
};
