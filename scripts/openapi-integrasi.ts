import { join } from "node:path";
import type { PrismaClient } from "../generated/prisma/client";
import { buatAplikasi } from "../services/integrasi/aplikasi";

const tujuan = join(import.meta.dir, "../services/integrasi/openapi.json");

// Dokumen dibangun dari skema rute saja, jadi tidak membutuhkan koneksi database.
const fastify = await buatAplikasi({ prisma: {} as PrismaClient, produksi: true });
await Bun.write(tujuan, `${JSON.stringify(fastify.swagger(), null, 3)}\n`);
await fastify.close();

console.log(`OpenAPI disimpan ke ${tujuan}`);
