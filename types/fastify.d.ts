import { PrismaClient } from "../generated/prisma/client";
import type { KeycloakUser } from "../prisma/keycloak-auth";

declare module "fastify" {
   interface FastifyInstance {
      prisma: PrismaClient;
      authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
      requireRoles: (roles: Array<string>) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
      requireModules: (moduleSlugs: Array<string>) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
   }

   interface FastifyRequest {
      user?: KeycloakUser;
   }
}
