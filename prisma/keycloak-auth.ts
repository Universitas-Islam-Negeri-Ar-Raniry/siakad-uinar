import "dotenv/config";
import type { FastifyInstance, FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import jwt from "jsonwebtoken";
import jwksClient from "jwks-rsa";
import { RoleAkses } from "../generated/prisma/client";

export interface KeycloakUser {
   sub: string;
   email_verified: boolean;
   name: string;
   preferred_username: string;
   given_name: string;
   family_name: string;
   email: string;
   realm_access?: {
      roles: Array<string>;
   };
   resource_access?: {
      [key: string]: {
         roles: RoleAkses[];
      };
   };
}

const KEYCLOAK_AUTH_SERVER_URL = "https://iam.ar-raniry.ac.id";
const KEYCLOAK_REALM = "uinar";
const KEYCLOAK_CLIENT_ID = "siakad";

const client = jwksClient({
   jwksUri: `${KEYCLOAK_AUTH_SERVER_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/certs`,
   cache: true,
   cacheMaxEntries: 5,
   cacheMaxAge: 600_000, // 10 minutes
});

function getKey(header: jwt.JwtHeader, callback: jwt.SigningKeyCallback) {
   client.getSigningKey(header.kid, (err, key) => {
      if (err) {
         callback(err);
         return;
      }
      const signingKey = key?.getPublicKey();
      callback(null, signingKey);
   });
}

const verifyToken = (token: string): Promise<KeycloakUser> => {
   return new Promise((resolve, reject) => {
      jwt.verify(
         token,
         getKey,
         {
            algorithms: ["RS256"],
            issuer: `${KEYCLOAK_AUTH_SERVER_URL}/realms/${KEYCLOAK_REALM}`,
            audience: [KEYCLOAK_REALM, KEYCLOAK_CLIENT_ID, "account"],
         },
         (err, decoded) => {
            if (err) {
               reject(err);
            } else {
               resolve(decoded as KeycloakUser);
            }
         },
      );
   });
};

type Pemeriksaan = (request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;

/**
 * Memasang pemeriksaan akses sebelum body dibaca dan divalidasi, sehingga permintaan tanpa hak
 * mendapat 401/403, bukan 400 yang membocorkan nama kolom.
 *
 * Tahapnya `preParsing`, bukan `onRequest`: hook onRequest global berjalan sebelum rate limit per IP
 * (yang dipasang per route), sehingga permintaan tanpa token tidak akan ikut dibatasi.
 */
export function pasangPemeriksaanAwal(fastify: FastifyInstance, ...pemeriksaan: Pemeriksaan[]) {
   for (const periksa of pemeriksaan) {
      // Hasilnya sengaja tidak dikembalikan: nilai balik hook preParsing dianggap sebagai body pengganti.
      fastify.addHook("preParsing", async (request, reply) => {
         await periksa(request, reply);
      });
   }
}

export const keycloakAuthPlugin: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   // Decorator untuk autentikasi
   fastify.decorate("authenticate", async (request: FastifyRequest, reply: FastifyReply) => {
      try {
         const authHeader = request.headers.authorization;

         if (!authHeader) {
            return reply.status(401).send({
               success: false,
               message: "Token tidak ditemukan",
               errors: [{ field: "authorization", message: "Header Authorization diperlukan" }],
            });
         }

         const token = authHeader.replace("Bearer ", "");

         if (!token) {
            return reply.status(401).send({
               success: false,
               message: "Format token tidak valid",
               errors: [{ field: "authorization", message: "Gunakan format: Bearer <token>" }],
            });
         }

         const user = await verifyToken(token);

         request.user = user;
      } catch (error: any) {
         const message = error.name === "TokenExpiredError" ? "Token sudah kedaluwarsa" : "Token tidak valid";

         return reply.status(401).send({
            success: false,
            message,
            errors: [{ field: "token", message: "Token tidak valid" }],
         });
      }
   });

   // Decorator untuk cek role
   fastify.decorate("requireRoles", (roles: RoleAkses[]) => {
      return async (request: FastifyRequest, reply: FastifyReply) => {
         const user = request.user;

         if (!user) {
            return reply.status(401).send({
               success: false,
               message: "Tidak terautentikasi",
            });
         }

         // Ambil role internal dari database berdasarkan username Keycloak.
         const dbUser = await prisma.pengguna.findUnique({
            where: {
               username: user?.preferred_username,
            },
            select: {
               role_akses: true,
            },
         });

         const userRoles = new Set<RoleAkses>(dbUser?.role_akses ? [dbUser.role_akses] : []);

         const hasRole = roles.some((role) => userRoles.has(role));

         if (!hasRole) {
            return reply.status(403).send({
               success: false,
               message: "Akses ditolak. Role tidak mencukupi",
               errors: [
                  {
                     field: "roles",
                     message: `Diperlukan salah satu role: ${roles.join(", ")}`,
                  },
               ],
            });
         }
      };
   });

   // Decorator untuk cek akses modul berdasarkan pengguna_module_akses.module_slug
   fastify.decorate("requireModules", (moduleSlugs: string[]) => {
      return async (request: FastifyRequest, reply: FastifyReply) => {
         const user = request.user;

         if (!user?.preferred_username) {
            return reply.status(401).send({
               success: false,
               message: "Tidak terautentikasi",
            });
         }

         const moduleAkses = await prisma.pengguna_module_akses.findFirst({
            where: {
               username: user.preferred_username,
               module_slug: { in: moduleSlugs },
            },
            select: {
               module_slug: true,
            },
         });

         if (!moduleAkses) {
            return reply.status(403).send({
               success: false,
               message: "Akses ditolak. Anda tidak memiliki akses ke modul ini",
               errors: [
                  {
                     field: "module",
                     message: `Diperlukan akses salah satu modul: ${moduleSlugs.join(", ")}`,
                  },
               ],
            });
         }
      };
   });
};

declare module "fastify" {
   interface FastifyRequest {
      user?: KeycloakUser;
   }

   interface FastifyInstance {
      authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
      requireRoles: (roles: RoleAkses[]) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
      requireModules: (moduleSlugs: string[]) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
   }
}

export default fp(keycloakAuthPlugin, { name: "keycloak-auth" });
