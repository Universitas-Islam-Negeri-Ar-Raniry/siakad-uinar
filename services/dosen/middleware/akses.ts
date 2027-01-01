import type { FastifyInstance } from "fastify";
import { pasangPemeriksaanAwal } from "../../../prisma/keycloak-auth";

export function pasangPemeriksaanAkses(fastify: FastifyInstance) {
   pasangPemeriksaanAwal(fastify, fastify.authenticate, fastify.requireRoles(["dosen"]));
}
