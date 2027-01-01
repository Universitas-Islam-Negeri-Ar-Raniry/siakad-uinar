/* eslint-disable unicorn/prefer-top-level-await */

import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import "dotenv/config";
import Fastify from "fastify";
import { keycloakAuthPlugin, type KeycloakUser } from "../../prisma/keycloak-auth";
import prismaPlugin from "../../prisma/prisma";
import { pasangPemeriksaanAkses } from "./middleware/akses";
import ajvCompilerPlugin from "./middleware/ajv-compiler";
import { routes } from "./routes";

declare global {
   interface BigInt {
      toJSON: () => string;
   }
}

// eslint-disable-next-line no-extend-native
BigInt.prototype.toJSON = function () {
   return this.toString();
};

const isProduction = process.env.NODE_ENV === "production";

if (process.env.BYPASS_AUTH === "true" && isProduction) {
   throw new Error("BYPASS_AUTH=true tidak diizinkan saat NODE_ENV=production.");
}

// NIP yang dipakai saat BYPASS_AUTH=true (development), agar data dosen asli tidak tertulis di source.
const DEV_DOSEN_NIP = process.env.DEV_DOSEN_NIP || "dosen-dev";

// Reverse proxy tepercaya (lihat siakad-firewall.sh). request.ip hanya diambil dari
// X-Forwarded-For bila koneksi datang dari alamat ini, sehingga rate-limit dihitung per
// klien asli, bukan satu bucket bersama untuk semua pengguna di belakang proxy.
const trustedProxies = (process.env.TRUSTED_PROXIES ?? "127.0.0.1")
   .split(",")
   .map((value) => value.trim())
   .filter(Boolean);

const fastify = Fastify({
   trustProxy: trustedProxies,
   logger: {
      level: "info",
      ...(isProduction
         ? {}
         : {
              transport: {
                 target: "pino-pretty",
                 options: {
                    translateTime: "HH:MM:ss Z",
                    ignore: "pid,hostname",
                 },
              },
           }),
   },
});

async function main() {
   const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(",") || [];

   // Security
   await fastify.register(helmet, {
      contentSecurityPolicy: {
         directives: {
            ...helmet.contentSecurityPolicy.getDefaultDirectives(),
            "frame-ancestors": ["'self'"],
         },
      },
   });

   await fastify.register(cors, {
      origin: (origin, cb) => {
         if (!origin || allowedOrigins.includes(origin)) {
            cb(null, true);
         } else {
            cb(new Error("Not allowed"), false);
         }
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
   });

   // Dihitung per dosen (NIP), bukan per IP, karena jaringan kampus keluar lewat IP publik yang sama.
   // Hook "preHandler" berjalan setelah autentikasi, sehingga request.user sudah terisi.
   await fastify.register(import("@fastify/rate-limit"), {
      max: 50,
      timeWindow: "1 minute",
      hook: "preHandler",
      keyGenerator: (request) => {
         const nip = request.user?.preferred_username;
         return nip ? `nip:${nip}` : `ip:${request.ip}`;
      },
   });

   // Swagger Documentation (disabled in production)
   if (!isProduction) {
      await fastify.register(swagger, {
         openapi: {
            info: {
               title: "Dosen API",
               description: "API modul Dosen",
               version: "1.0.0",
            },
            servers: [
               {
                  url: `http://${process.env.API_HOST_AKADEMIK}:${process.env.API_PORT_AKADEMIK}`,
               },
            ],
            components: {
               securitySchemes: {
                  bearerAuth: {
                     type: "http",
                     scheme: "bearer",
                     bearerFormat: "JWT",
                  },
               },
            },
            security: [{ bearerAuth: [] }],
         },
      });

      await fastify.register(swaggerUi, {
         routePrefix: "/docs",
         uiConfig: {
            docExpansion: "list",
            deepLinking: false,
         },
      });
   }

   // Health check
   fastify.get("/health", async () => ({
      status: "ok",
      timestamp: new Date().toISOString(),
   }));

   // Plugins
   await fastify.register(ajvCompilerPlugin);
   await fastify.register(prismaPlugin);

   if (process.env.BYPASS_AUTH !== "true") {
      await fastify.register(keycloakAuthPlugin);

      pasangPemeriksaanAkses(fastify);
   } else {
      const devUser: KeycloakUser = {
         sub: DEV_DOSEN_NIP,
         email_verified: true,
         name: "Dosen Development",
         preferred_username: DEV_DOSEN_NIP,
         given_name: "Dosen",
         family_name: "Development",
         email: "",
      };

      fastify.addHook("onRequest", async (request) => {
         request.user = devUser;
      });
   }

   async function registerRoutes(routeList: typeof routes, parentPrefix = "") {
      for (const r of routeList) {
         const fullPrefix = `${parentPrefix}${r.prefix}`;
         if (r.children) {
            await registerRoutes(r.children, fullPrefix);
         }
         if (r.controller) {
            for (const controller of r.controller) {
               await fastify.register(controller, {
                  prefix: fullPrefix,
               });
            }
         }
      }
   }
   await registerRoutes(routes);

   // Start server
   try {
      await fastify.listen({
         port: Number.parseInt(process.env.API_PORT_AKADEMIK || "3000", 10),
         host: process.env.API_HOST || "0.0.0.0",
      });
      fastify.log.info(`Server running at http://${process.env.API_HOST}:${process.env.API_PORT_AKADEMIK}`);
   } catch (err) {
      fastify.log.error(err);
      process.exit(1);
   }
}

main().catch((err) => {
   fastify.log.error(err);
   process.exit(1);
});
