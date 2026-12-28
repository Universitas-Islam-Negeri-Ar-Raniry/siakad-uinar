import type { FastifyPluginAsync } from "fastify";
import { queryKosong, responsHalaman, responsSatu } from "../../common/schema";
import type { FilterMahasiswa } from "./aturan";
import { paramsNim, propertiDetailMahasiswa, propertiMahasiswa, queryMahasiswa } from "./schema";
import { getDaftarService, getDetailService } from "./service";

export const mahasiswaController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;
   const config = { izin: "mahasiswa" as const };
   const tags = ["Mahasiswa"];

   fastify.get(
      "",
      {
         config,
         schema: { tags, summary: "Daftar mahasiswa", querystring: queryMahasiswa, response: { 200: responsHalaman(propertiMahasiswa) } },
      },
      (request) => getDaftarService(prisma, request.query as FilterMahasiswa & { page: number; limit: number }),
   );

   fastify.get(
      "/:nim",
      {
         config,
         schema: {
            tags,
            summary: "Satu mahasiswa berdasarkan NIM",
            params: paramsNim,
            querystring: queryKosong,
            response: { 200: responsSatu(propertiDetailMahasiswa) },
         },
      },
      (request, reply) => getDetailService(prisma, (request.params as { nim: string }).nim, reply),
   );
};
