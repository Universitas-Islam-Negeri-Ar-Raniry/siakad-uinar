/* eslint-disable unicorn/prefer-top-level-await */

import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import multipart from "@fastify/multipart";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import "dotenv/config";
import Fastify, { type FastifyReply, type FastifyRequest } from "fastify";
import prismaPlugin from "../../prisma/prisma";
import ajvCompilerPlugin from "./middleware/ajv-compiler";
import { routes } from "./routes";
import { AUTH_PENDAFTAR_PREFIX } from "./auth/pendaftar/better-auth";
import { mulaiWorkerEmail } from "./modules/notifikasi/worker";

declare global {
   interface BigInt {
      toJSON: () => string;
   }
}

// eslint-disable-next-line no-extend-native
BigInt.prototype.toJSON = function () {
   return this.toString();
};

// routes
import { normalizeEmptyString } from "./middleware/normalizeEmptyString";
import { keycloakAuthPlugin } from "../../prisma/keycloak-auth";

const isProduction = process.env.NODE_ENV === "production";
// /portal/ tetap dijaga, tetapi oleh session Better Auth di controllernya.
const PUBLIC_PREFIXES = ["/public/", `${AUTH_PENDAFTAR_PREFIX}/`, "/portal/"];

if (process.env.BYPASS_AUTH === "true" && isProduction) {
   throw new Error("BYPASS_AUTH=true tidak diizinkan saat NODE_ENV=production.");
}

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

   // Multipart for file uploads
   await fastify.register(multipart, {
      limits: {
         fileSize: 10 * 1024 * 1024, // 10MB
      },
   });

   await fastify.register(import("@fastify/rate-limit"), {
      max: 50,
      timeWindow: "1 minute",
   });

   // Swagger Documentation (disabled in production)
   if (!isProduction) {
      await fastify.register(swagger, {
         openapi: {
            info: {
               title: "Siakad API",
               description: "API untuk Sistem Siakad",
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

      // Route /public/ dan /api/auth/ dipakai portal pmb-frontend tanpa token Keycloak. Dicek dari pola route
      // (routeOptions.url), bukan URL mentah, agar tidak bisa dibobol lewat path/query buatan.
      const kecualiPublik =
         (hook: (request: FastifyRequest, reply: FastifyReply) => Promise<void>) =>
         async (request: FastifyRequest, reply: FastifyReply) => {
            const url = request.routeOptions.url;
            if (url && PUBLIC_PREFIXES.some((prefix) => url.startsWith(prefix))) return;
            await hook(request, reply);
         };

      fastify.addHook("preHandler", kecualiPublik(fastify.authenticate));
      fastify.addHook("preHandler", kecualiPublik(fastify.requireRoles(["super_admin"])));
      fastify.addHook("preHandler", kecualiPublik(fastify.requireModules(["pmb"])));
   }

   fastify.addHook("preValidation", async (request) => {
      normalizeEmptyString(request.body as { [x: string]: null });
   });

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

   const hentikanWorkerEmail = mulaiWorkerEmail(fastify.prisma, fastify.log);
   fastify.addHook("onClose", hentikanWorkerEmail);

   // Start server
   try {
      fastify.listen({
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
