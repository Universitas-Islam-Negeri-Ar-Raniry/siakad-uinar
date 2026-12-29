import type { FastifyPluginAsync } from "fastify";
import { queryKosong, responsHalaman, responsSatu } from "../../common/schema";
import type { FilterMahasiswa } from "./aturan";
import { badanNim, paramsNim, propertiDetailMahasiswa, propertiMahasiswa, queryMahasiswa } from "./schema";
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

   // POST walau hanya membaca: NIM di badan tidak ikut tercatat di log akses proxy.
   fastify.post(
      "/cari",
      {
         config,
         schema: {
            tags,
            summary: "Satu mahasiswa berdasarkan NIM di badan permintaan",
            querystring: queryKosong,
            body: badanNim,
            response: { 200: responsSatu(propertiDetailMahasiswa) },
         },
      },
      (request, reply) => getDetailService(prisma, (request.body as { nim: string }).nim, reply),
   );
};
