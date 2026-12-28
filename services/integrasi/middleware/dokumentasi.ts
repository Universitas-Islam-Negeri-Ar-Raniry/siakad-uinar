import swaggerUi from "@fastify/swagger-ui";
import type { FastifyInstance } from "fastify";
import { cocokkanHash, hashKunci } from "../../lib/api-kunci";
import { galat } from "../common/schema";

const PENGGUNA = "docs";
const SATU_MENIT = 60_000;
// Satu kali membuka halaman memakai sekitar tujuh permintaan.
const MAKS_PERMINTAAN_PER_MENIT = 60;

/** Swagger UI di /docs. Bila `sandi` diisi, semua alamatnya memerlukan HTTP Basic Auth. */
export async function pasangDokumentasi(fastify: FastifyInstance, sandi?: string, prefiksPublik?: string) {
   await fastify.register(async (dokumentasi) => {
      if (sandi) await pasangKataSandi(dokumentasi, sandi);

      await dokumentasi.register(swaggerUi, { routePrefix: "/docs", indexPrefix: prefiksPublik });
   });
}

async function pasangKataSandi(fastify: FastifyInstance, sandi: string) {
   await fastify.register(import("@fastify/rate-limit"), { global: false });

   const periksaBatas = fastify.createRateLimit({
      max: MAKS_PERMINTAAN_PER_MENIT,
      timeWindow: SATU_MENIT,
      keyGenerator: (request) => `docs:${request.ip}`,
   });
   const hash = hashKunci(`${PENGGUNA}:${sandi}`);

   fastify.addHook("onRequest", async (request, reply) => {
      const kredensial = /^Basic (.+)$/i.exec(request.headers.authorization ?? "")?.[1];

      if (kredensial) {
         // Dihitung sebelum dicocokkan, supaya tebakan yang benar tidak lolos dari batas.
         const batas = await periksaBatas(request);

         if (!batas.isAllowed && batas.isExceeded) {
            return reply.status(429).header("retry-after", batas.ttlInSeconds).send(galat("Batas permintaan terlampaui"));
         }

         if (cocokkanHash(Buffer.from(kredensial, "base64").toString("utf8"), hash)) return;
      }

      return reply
         .status(401)
         .header("www-authenticate", 'Basic realm="Dokumentasi API SIAKAD", charset="UTF-8"')
         .send(galat("Kata sandi dokumentasi diperlukan"));
   });
}
