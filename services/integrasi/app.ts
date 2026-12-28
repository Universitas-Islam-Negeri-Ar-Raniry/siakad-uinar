/* eslint-disable unicorn/prefer-top-level-await */

import "dotenv/config";
import type { PrismaClient } from "../../generated/prisma/client";
import { prisma } from "../../prisma/prisma";
import { buatAplikasi } from "./aplikasi";

const produksi = process.env.NODE_ENV === "production";

const trustProxy = (process.env.TRUSTED_PROXIES ?? "127.0.0.1")
   .split(",")
   .map((nilai) => nilai.trim())
   .filter(Boolean);

async function main() {
   const fastify = await buatAplikasi({
      prisma: prisma as unknown as PrismaClient,
      produksi,
      sandiDokumentasi: process.env.SANDI_DOKUMENTASI_API,
      prefiksPublik: process.env.PREFIKS_PUBLIK_API,
      trustProxy,
      logger: {
         level: "info",
         ...(produksi
            ? {}
            : { transport: { target: "pino-pretty", options: { translateTime: "HH:MM:ss Z", ignore: "pid,hostname" } } }),
      },
   });

   await prisma.$connect();
   await fastify.listen({
      port: Number.parseInt(process.env.API_PORT_AKADEMIK || "3000", 10),
      host: process.env.API_HOST || "0.0.0.0",
   });
}

main().catch((error: Error) => {
   console.error("Layanan integrasi gagal dijalankan:", error.message);
   process.exit(1);
});
