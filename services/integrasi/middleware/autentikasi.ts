import type { FastifyInstance, FastifyRequest } from "fastify";
import { bacaAwalan, cocokkanHash, kunciAktif, type Izin } from "../../lib/api-kunci";
import { galat } from "../common/schema";

export interface Klien {
   id: string;
   nama: string;
   izin: Izin[];
   batas_per_menit: number;
   awalan: string;
}

declare module "fastify" {
   interface FastifyRequest {
      klien: Klien | null;
      lewatiCatatan: boolean;
   }

   interface FastifyContextConfig {
      izin?: Izin;
   }
}

const HEADER = "x-api-key";
const SATU_MENIT = 60_000;
const MAKS_KEY_SALAH_PER_MENIT = 20;

const tolakKey = () => galat("API key tidak valid", [{ field: "X-API-Key", message: "API key tidak valid" }]);

const cariKlien = async (fastify: FastifyInstance, request: FastifyRequest): Promise<Klien | null> => {
   const kunci = request.headers[HEADER];
   const awalan = bacaAwalan(kunci);

   if (!awalan) return null;

   // Sengaja tanpa cache, supaya pencabutan key langsung berlaku.
   const baris = await fastify.prisma.api_kunci.findUnique({
      where: { awalan },
      select: {
         id: true,
         hash: true,
         kedaluwarsa_pada: true,
         dicabut_pada: true,
         api_klien: { select: { id: true, nama: true, izin: true, batas_per_menit: true, aktif: true } },
      },
   });
   const sekarang = new Date();

   if (!baris || !cocokkanHash(kunci as string, baris.hash) || !kunciAktif(baris, sekarang) || baris.api_klien.aktif !== "IYA") {
      return null;
   }

   fastify.prisma.api_kunci
      .updateMany({
         where: {
            id: baris.id,
            OR: [{ terakhir_dipakai: null }, { terakhir_dipakai: { lt: new Date(sekarang.getTime() - SATU_MENIT) } }],
         },
         data: { terakhir_dipakai: sekarang },
      })
      .catch((error: Error) => request.log.error({ nama: error.name }, "Gagal memperbarui waktu pemakaian key"));

   const { id, nama, izin, batas_per_menit } = baris.api_klien;

   return { id, nama, izin: izin as Izin[], batas_per_menit, awalan };
};

/**
 * Urutan: key (onRequest), batas permintaan (preValidation), validasi skema, lalu izin (preHandler).
 * Harus dipasang sebelum rute didaftarkan pada cakupan yang sama.
 */
export async function pasangAutentikasi(fastify: FastifyInstance) {
   await fastify.register(import("@fastify/rate-limit"), {
      hook: "preValidation",
      timeWindow: SATU_MENIT,
      max: (request) => request.klien?.batas_per_menit ?? 1,
      keyGenerator: (request) => `klien:${request.klien?.id}`,
   });

   const periksaKeySalah = fastify.createRateLimit({
      max: MAKS_KEY_SALAH_PER_MENIT,
      timeWindow: SATU_MENIT,
      keyGenerator: (request) => `ip:${request.ip}`,
   });

   fastify.addHook("onRoute", (rute) => {
      if (!rute.config?.izin) {
         throw new Error(`Rute ${rute.url} belum menyatakan config.izin`);
      }
   });

   fastify.addHook("onRequest", async (request, reply) => {
      request.klien = await cariKlien(fastify, request);

      if (request.klien) return;

      const batas = await periksaKeySalah(request);

      if (!batas.isAllowed && batas.isExceeded) {
         // Tidak dicatat, supaya tabel catatan tidak bisa dibanjiri.
         request.lewatiCatatan = true;
         return reply.status(429).send(galat("Batas permintaan terlampaui"));
      }

      return reply.status(401).send(tolakKey());
   });

   fastify.addHook("preHandler", async (request, reply) => {
      const izin = request.routeOptions.config.izin;

      if (!izin || !request.klien?.izin.includes(izin)) {
         return reply.status(403).send(galat("Akses ditolak", [{ field: "izin", message: `Diperlukan izin: ${izin}` }]));
      }
   });
}
