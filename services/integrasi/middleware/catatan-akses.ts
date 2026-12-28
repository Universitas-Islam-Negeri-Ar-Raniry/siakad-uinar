import type { FastifyInstance } from "fastify";
import { bacaAwalan } from "../../lib/api-kunci";

/** Mencatat pola rute, bukan URL asli, karena URL bisa memuat NIM. */
export function pasangCatatanAkses(fastify: FastifyInstance) {
   fastify.addHook("onResponse", async (request, reply) => {
      if (request.lewatiCatatan) return;

      try {
         await fastify.prisma.api_log_akses.create({
            data: {
               id_klien: request.klien?.id ?? null,
               awalan: request.klien?.awalan ?? bacaAwalan(request.headers["x-api-key"]),
               endpoint: request.routeOptions.url ?? "-",
               kode_respons: reply.statusCode,
               durasi_ms: Math.round(reply.elapsedTime),
               ip: request.ip,
            },
            select: { id: true },
         });
      } catch (error) {
         request.log.error({ nama: (error as Error).name }, "Gagal menulis catatan akses");
      }
   });
}
