import type { FastifyPluginAsync } from "fastify";
import { queryKosong, responsDaftar } from "../../common/schema";
import { propertiFakultas, propertiPeriode, propertiProgramStudi, propertiStatus } from "./schema";
import { getFakultasService, getPeriodeService, getProgramStudiService, getStatusService } from "./service";

const opsi = (summary: string, properti: object) => ({
   config: { izin: "referensi" as const },
   schema: { tags: ["Referensi"], summary, querystring: queryKosong, response: { 200: responsDaftar(properti) } },
});

export const referensiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get("/fakultas", opsi("Daftar fakultas", propertiFakultas), () => getFakultasService(prisma));
   fastify.get("/program-studi", opsi("Daftar program studi", propertiProgramStudi), () => getProgramStudiService(prisma));
   fastify.get("/periode", opsi("Daftar periode akademik", propertiPeriode), () => getPeriodeService(prisma));
   fastify.get("/status-mahasiswa", opsi("Daftar status mahasiswa", propertiStatus), () => getStatusService(prisma));
};
