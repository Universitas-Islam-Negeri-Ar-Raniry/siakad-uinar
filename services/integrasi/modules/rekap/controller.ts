import type { FastifyPluginAsync } from "fastify";
import { responsDaftar } from "../../common/schema";
import type { FilterRekap } from "./repository";
import { propertiRekap, queryRekap } from "./schema";
import { getRekapService } from "./service";

export const rekapController: FastifyPluginAsync = async (fastify) => {
   fastify.get(
      "/mahasiswa",
      {
         config: { izin: "rekap" },
         schema: {
            tags: ["Rekap"],
            summary: "Jumlah mahasiswa per prodi, angkatan, dan status",
            querystring: queryRekap,
            response: { 200: responsDaftar(propertiRekap) },
         },
      },
      (request) => getRekapService(fastify.prisma, request.query as FilterRekap),
   );
};
