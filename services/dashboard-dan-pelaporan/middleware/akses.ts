import type { FastifyInstance } from "fastify";

const MODUL = "dashboard-dan-pelaporan";

export function pasangPemeriksaanAkses(fastify: FastifyInstance) {
   fastify.addHook("preHandler", fastify.authenticate);
   fastify.addHook("preHandler", fastify.requireModules([MODUL]));
}
