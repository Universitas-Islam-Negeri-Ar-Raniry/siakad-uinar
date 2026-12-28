import helmet from "@fastify/helmet";
import swagger from "@fastify/swagger";
import Fastify, { LogController, type FastifyInstance, type FastifyServerOptions } from "fastify";
import type { PrismaClient } from "../../generated/prisma/client";
import { pasangAutentikasi } from "./middleware/autentikasi";
import { pasangCatatanAkses } from "./middleware/catatan-akses";
import { pasangDokumentasi } from "./middleware/dokumentasi";
import { pasangValidasi } from "./middleware/ajv-compiler";
import { routes, type RouteGroup } from "./routes";

export interface OpsiAplikasi {
   prisma: PrismaClient;
   produksi: boolean;
   /** Kata sandi /docs. Di produksi, /docs tidak tersedia bila ini kosong. */
   sandiDokumentasi?: string;
   /** Awalan alamat publik yang dibuang reverse proxy, misalnya /api/integrasi. Hanya dipakai dokumentasi. */
   prefiksPublik?: string;
   rute?: RouteGroup[];
   logger?: FastifyServerOptions["logger"];
   trustProxy?: string[];
}

const daftarkanRute = async (fastify: FastifyInstance, daftar: RouteGroup[], induk = "") => {
   for (const grup of daftar) {
      const prefix = `${induk}${grup.prefix}`;

      if (grup.children) await daftarkanRute(fastify, grup.children, prefix);

      for (const controller of grup.controller ?? []) {
         await fastify.register(controller, { prefix });
      }
   }
};

/** Menyusun server tanpa listen, supaya bisa diuji dengan inject(). */
export async function buatAplikasi(opsi: OpsiAplikasi): Promise<FastifyInstance> {
   const fastify = Fastify({
      logger: opsi.logger ?? false,
      trustProxy: opsi.trustProxy ?? false,
      // Log bawaan memuat URL lengkap beserta NIM; penggantinya adalah tabel api_log_akses.
      logController: new LogController({ disableRequestLogging: true }),
      exposeHeadRoutes: false,
   });

   fastify.decorate("prisma", opsi.prisma);
   fastify.decorateRequest("klien", null);
   fastify.decorateRequest("lewatiCatatan", false);

   pasangValidasi(fastify);
   // Tanpa ini, browser memaksa aset /docs ke HTTPS saat layanan dibuka lewat HTTP.
   await fastify.register(helmet, { contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } });

   await fastify.register(swagger, {
      openapi: {
         info: {
            title: "API SIAKAD untuk Aplikasi Internal",
            description: "API hanya-baca. Panduan pemakaian ada di services/integrasi/README.md.",
            version: "1.0.0",
         },
         components: { securitySchemes: { apiKey: { type: "apiKey", in: "header", name: "X-API-Key" } } },
         security: [{ apiKey: [] }],
         ...(opsi.prefiksPublik && { servers: [{ url: opsi.prefiksPublik }] }),
      },
   });

   if (!opsi.produksi || opsi.sandiDokumentasi) {
      await pasangDokumentasi(fastify, opsi.sandiDokumentasi, opsi.prefiksPublik);
   }

   fastify.get("/health", { schema: { hide: true } }, async () => ({ status: "ok", timestamp: new Date().toISOString() }));

   // Semua rute data berada di cakupan ini, sehingga selalu melewati pemeriksaan key dan izin.
   await fastify.register(async (data) => {
      pasangCatatanAkses(data);
      await pasangAutentikasi(data);
      await daftarkanRute(data, opsi.rute ?? routes);
   });

   await fastify.ready();

   return fastify;
}
