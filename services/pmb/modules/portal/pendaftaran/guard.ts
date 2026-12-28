import type { FastifyReply, FastifyRequest } from "fastify";
import { fromNodeHeaders } from "better-auth/node";
import type { KeycloakUser } from "../../../../../prisma/keycloak-auth";
import { authPendaftar } from "../../../auth/pendaftar/better-auth";

export interface AkunPendaftar {
   id: string;
   email: string;
   name: string;
}

declare module "fastify" {
   interface FastifyRequest {
      akunPendaftar?: AkunPendaftar;
   }
}

/** Semua route portal wajib masuk dengan akun Better Auth yang emailnya sudah terverifikasi. */
export const requireAkunPendaftar = async (request: FastifyRequest, reply: FastifyReply) => {
   const session = await authPendaftar.api.getSession({ headers: fromNodeHeaders(request.headers) });

   if (!session) {
      return reply.status(401).send({ success: false, message: "Silakan masuk terlebih dahulu." });
   }
   if (!session.user.emailVerified) {
      return reply.status(403).send({ success: false, message: "Verifikasi email Anda terlebih dahulu." });
   }

   request.akunPendaftar = { id: session.user.id, email: session.user.email, name: session.user.name };
   // Service admin mengisi user_modified dari request.user; tandai perubahan berasal dari akun portal.
   request.user = { preferred_username: `pendaftar:${session.user.email}` } as unknown as KeycloakUser;
};
