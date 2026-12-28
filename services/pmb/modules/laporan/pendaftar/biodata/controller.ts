import type { FastifyPluginAsync } from "fastify";
import { responseDataTable, responseSuccess } from "../../../../common/schema";
import { queryBiodata, queryEksporBiodata } from "./schema";
import { eksporBiodataService, getBiodataService, getOpsiService } from "./service";

export const laporanPendaftarBiodataController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;
   const tags = ["Laporan Biodata Pendaftar"];

   fastify.get("/opsi", { schema: { tags, response: { 200: responseSuccess } } }, async (request, reply) => await getOpsiService(prisma, request, reply));

   fastify.get(
      "/ekspor",
      { schema: { tags, querystring: queryEksporBiodata } },
      async (request, reply) => await eksporBiodataService(prisma, request, reply),
   );

   fastify.get(
      "",
      { schema: { tags, querystring: queryBiodata, response: { 200: responseDataTable } } },
      async (request, reply) => await getBiodataService(prisma, request, reply),
   );
};
