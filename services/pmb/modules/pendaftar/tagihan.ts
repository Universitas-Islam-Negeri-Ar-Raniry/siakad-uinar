import type { FastifyReply, FastifyRequest } from "fastify";
import type { PrismaClient } from "../../../../generated/prisma/client";
import { forgetByPattern } from "../../helpers/redis/cache";
import { POLA_CACHE_DAFTAR_ULANG } from "../daftar-ulang/aturan";
import { alasanTolakBatalLunas } from "../tagihan/aturan";
import { antrekanEmail } from "../notifikasi/outbox";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;

const gagal = (reply: FastifyReply, status: number, message: string) => reply.status(status).send({ success: false, message });

/** Mutasi tagihan mengubah daftar pendaftar, detail, dan periode; buang cache keduanya. */
const lupakanCache = async () => {
   await Promise.all(POLA_CACHE_DAFTAR_ULANG.map((pola) => forgetByPattern(pola)));
};

/** Tandai lunas manual: isi `lunas_pada` dan buka gerbang bayar pendaftar dalam satu transaksi. Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE). */
export const tandaiLunasFormulirService: Handler = async (prisma, request, reply) => {
   const { id_pendaftar } = request.params as { id_pendaftar: string };
   const user = request.user?.preferred_username ?? null;

   const hasil = await prisma.$transaction(async (tx) => {
      const [row] = await tx.$queryRaw<{ id: string; lunas_pada: Date | null }[]>`
         SELECT id, lunas_pada FROM tagihan_pendaftar
          WHERE id_pendaftar = ${id_pendaftar}::uuid AND jenis = 'FORMULIR' FOR UPDATE`;
      if (!row) return 404 as const;
      if (row.lunas_pada) return 409 as const;
      const lunasPada = new Date();
      await tx.tagihan_pendaftar.update({ where: { id: row.id }, data: { lunas_pada: lunasPada, ditandai_oleh: user, user_modified: user, update_at: lunasPada } });
      await tx.pendaftar.update({ where: { id: id_pendaftar }, data: { status_bayar_formulir: "IYA" } });
      await antrekanEmail(tx, [
         {
            jenis: "pembayaran_formulir_dikonfirmasi",
            id_pendaftar,
            event_key: `pembayaran-formulir:${id_pendaftar}:${lunasPada.toISOString()}`,
         },
      ]);
      return 200 as const;
   });

   if (hasil === 404) return gagal(reply, 404, "Tagihan formulir tidak ditemukan.");
   if (hasil === 409) return gagal(reply, 409, "Tagihan sudah lunas.");
   await lupakanCache();
   return reply.send({ success: true, message: "Tagihan formulir ditandai lunas." });
};

/** Batalkan lunas manual; ditolak bila pendaftar sudah finalisasi. Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE). */
export const batalLunasFormulirService: Handler = async (prisma, request, reply) => {
   const { id_pendaftar } = request.params as { id_pendaftar: string };
   const user = request.user?.preferred_username ?? null;

   const hasil = await prisma.$transaction(async (tx) => {
      const [row] = await tx.$queryRaw<{ id: string; lunas_pada: Date | null; finalisasi_data: "IYA" | "TIDAK" }[]>`
         SELECT t.id, t.lunas_pada, p.finalisasi_data FROM tagihan_pendaftar t JOIN pendaftar p ON p.id = t.id_pendaftar
          WHERE t.id_pendaftar = ${id_pendaftar}::uuid AND t.jenis = 'FORMULIR' FOR UPDATE OF t, p`;
      if (!row) return { status: 404 as const };
      if (!row.lunas_pada) return { status: 409 as const, pesan: "Tagihan belum lunas." };
      const alasan = alasanTolakBatalLunas(row);
      if (alasan) return { status: 409 as const, pesan: alasan };
      await tx.tagihan_pendaftar.update({ where: { id: row.id }, data: { lunas_pada: null, ditandai_oleh: null, user_modified: user, update_at: new Date() } });
      await tx.pendaftar.update({ where: { id: id_pendaftar }, data: { status_bayar_formulir: "TIDAK" } });
      return { status: 200 as const };
   });

   if (hasil.status === 404) return gagal(reply, 404, "Tagihan formulir tidak ditemukan.");
   if (hasil.status === 409) return gagal(reply, 409, hasil.pesan);
   await lupakanCache();
   return reply.send({ success: true, message: "Lunas formulir dibatalkan." });
};
