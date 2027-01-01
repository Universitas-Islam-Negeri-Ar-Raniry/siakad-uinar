import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Prisma } from "../../../generated/prisma/client";
import { pasangPemeriksaanAwal } from "../../../prisma/keycloak-auth";

type PemilikData = "riwayat_pendidikan" | "krs" | "krs_detail" | "proposal_tugas_akhir" | "tugas_akhir" | "konsultasi_bimbingan_ta";
type SumberId = "params" | "query" | "body";

/**
 * Menandai rute yang boleh dipakai operator. Rute tanpa tanda ini hanya untuk super_admin.
 *
 * - `umum`: tidak memuat data milik prodi.
 * - `disaring`: service-nya WAJIB menyaring hasil dengan `request.cakupanProdi`.
 * - `prodi`: `id_program_studi` pada query harus termasuk prodi operator.
 * - objek `milik`: seluruh data yang dituju harus milik mahasiswa di prodi operator.
 */
export type AksesOperator = "umum" | "disaring" | "prodi" | { milik: PemilikData; ambilId: (request: FastifyRequest) => string[] };

declare module "fastify" {
   interface FastifyRequest {
      /** Prodi yang boleh diakses operator; undefined berarti tidak dibatasi (super_admin). */
      cakupanProdi?: string[];
   }

   interface FastifyContextConfig {
      aksesOperator?: AksesOperator;
   }
}

/** ID diambil dari kolom `id_<pemilik>`, tunggal maupun larik. */
export const milikProdi = (milik: PemilikData, sumber: SumberId): { aksesOperator: AksesOperator } => ({
   aksesOperator: {
      milik,
      ambilId: (request) => [(request[sumber] as Record<string, string | string[]>)[`id_${milik}`]].flat(),
   },
});

export const saringProdi = (cakupan?: string[]): Prisma.riwayat_pendidikanWhereInput => (cakupan ? { id_prodi: { in: cakupan } } : {});

const tolak = (reply: FastifyReply, message: string) => reply.status(403).send({ success: false, message });

export function pasangAksesAkademik(fastify: FastifyInstance) {
   const { prisma } = fastify;

   const muatCakupan = async (request: FastifyRequest, reply: FastifyReply) => {
      const pengguna = await prisma.pengguna.findUnique({
         where: { username: request.user?.preferred_username ?? "" },
         select: { role_akses: true, pengguna_program_studi: { select: { id_program_studi: true } } },
      });

      if (pengguna?.role_akses === "super_admin") {
         return;
      }

      if (pengguna?.role_akses !== "operator" || !request.routeOptions?.config?.aksesOperator) {
         return tolak(reply, "Akses ditolak. Fitur ini hanya untuk administrator");
      }

      if (pengguna.pengguna_program_studi.length === 0) {
         return tolak(reply, "Akun operator Anda belum memiliki program studi. Hubungi administrator");
      }

      request.cakupanProdi = pengguna.pengguna_program_studi.map((item) => item.id_program_studi);
   };

   const hitungMilik = async (milik: PemilikData, id: string[], cakupan: string[]): Promise<number> => {
      const riwayat_pendidikan = saringProdi(cakupan);

      switch (milik) {
         case "riwayat_pendidikan":
            return await prisma.riwayat_pendidikan.count({ where: { id: { in: id }, ...riwayat_pendidikan } });
         case "krs":
            return await prisma.krs.count({ where: { id: { in: id }, riwayat_pendidikan } });
         case "krs_detail":
            return await prisma.krs_detail.count({ where: { id: { in: id }, krs: { riwayat_pendidikan } } });
         case "proposal_tugas_akhir":
            return await prisma.proposal_tugas_akhir.count({ where: { id: { in: id }, riwayat_pendidikan } });
         case "tugas_akhir":
            return await prisma.tugas_akhir.count({ where: { id: { in: id }, riwayat_pendidikan } });
         case "konsultasi_bimbingan_ta":
            return await prisma.konsultasi_bimbingan_ta.count({ where: { id: { in: id }, tugas_akhir: { riwayat_pendidikan } } });
      }
   };

   pasangPemeriksaanAwal(
      fastify,
      fastify.authenticate,
      fastify.requireRoles(["super_admin", "operator"]),
      fastify.requireModules(["akademik"]),
      muatCakupan,
   );

   // Setelah validasi, sebelum service membaca cache. Data prodi lain dijawab sama seperti data yang tidak ada.
   fastify.addHook("preHandler", async (request, reply) => {
      const cakupan = request.cakupanProdi;
      const akses = request.routeOptions.config.aksesOperator;

      if (!cakupan || !akses || akses === "umum" || akses === "disaring") {
         return;
      }

      const { id_program_studi } = (request.query ?? {}) as { id_program_studi?: string };
      const prodiSesuai = id_program_studi ? cakupan.includes(id_program_studi.toLowerCase()) : akses !== "prodi";
      const id = akses === "prodi" ? [] : [...new Set(akses.ambilId(request).map((item) => item.toLowerCase()))];

      if (!prodiSesuai || (akses !== "prodi" && (await hitungMilik(akses.milik, id, cakupan)) !== id.length)) {
         return reply.status(404).send({ success: false, message: "Data tidak ditemukan" });
      }
   });
}
