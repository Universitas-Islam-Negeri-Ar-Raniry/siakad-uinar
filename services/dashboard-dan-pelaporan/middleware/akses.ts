import type { FastifyInstance } from "fastify";
import { pasangPemeriksaanAwal } from "../../../prisma/keycloak-auth";

const MODUL = "dashboard-dan-pelaporan";

export function pasangPemeriksaanAkses(fastify: FastifyInstance) {
   pasangPemeriksaanAwal(fastify, fastify.authenticate, fastify.requireModules([MODUL]));
}
