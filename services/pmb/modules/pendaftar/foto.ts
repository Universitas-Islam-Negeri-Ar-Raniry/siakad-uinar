import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../generated/prisma/client";
import { forgetByPattern } from "../../helpers/redis/cache";
import { extractGoogleDriveFileId, getDrive } from "../../lib/google-drive";
import { perkecilFoto } from "../../lib/pdf";
import { fotoUntukKlien, tokenFoto, validasiVerifikasi, type KolomFoto } from "./verifikasi-berkas";
import { POLA_CACHE_SYARAT_SELEKSI } from "../seleksi/syarat-seleksi/aturan";

export const selectFoto = {
   foto_link_view: true,
   foto_link_download: true,
   foto_mime_type: true,
   foto_diperbarui: true,
   status_verifikasi_foto: true,
   catatan_verifikasi_foto: true,
   foto_diverifikasi_oleh: true,
   foto_diverifikasi_pada: true,
} as const;

export const getFotoRepository = async (prisma: PrismaClient, id_pendaftar: string) =>
   await prisma.pendaftar.findUnique({ where: { id: id_pendaftar }, select: { finalisasi_data: true, ...selectFoto } });

/** Foto versi admin: seperti `fotoUntukKlien` ditambah verifikator. */
export const fotoUntukAdmin = (p: KolomFoto & { foto_diverifikasi_pada: Date | string | null }) => ({
   ...fotoUntukKlien(p),
   diverifikasi_oleh: p.foto_diverifikasi_oleh,
   diverifikasi_pada: p.foto_diverifikasi_pada,
});

/** Unduh foto dari Drive lalu perkecil untuk PDF; `null` bila tidak ada, gagal diambil, atau bukan gambar. */
export const ambilFotoDrive = async (link_view: string | null): Promise<{ buffer: Buffer; mime: string } | null> => {
   const fileId = extractGoogleDriveFileId(link_view);
   if (!fileId) return null;
   // Di luar try: konfigurasi Drive yang hilang harus gagal, bukan menghasilkan PDF tanpa foto.
   const drive = getDrive();
   try {
      const res = await drive.files.get({ fileId, alt: "media", supportsAllDrives: true }, { responseType: "arraybuffer" });
      const kecil = await perkecilFoto(Buffer.from(res.data as ArrayBuffer));
      return kecil ? { buffer: kecil, mime: "image/jpeg" } : null;
   } catch {
      return null;
   }
};

/** Alirkan pas foto dari Drive ke klien; 404 bila belum ada atau sudah hilang di Drive. */
export const kirimFotoDrive = async (reply: FastifyReply, foto: { foto_link_view: string | null; foto_mime_type: string | null } | null) => {
   const fileId = extractGoogleDriveFileId(foto?.foto_link_view);
   const tidakAda = () => reply.status(404).send({ success: false, message: "Pas foto belum diunggah." });
   if (!foto || !fileId) return tidakAda();

   let res;
   try {
      res = await getDrive().files.get({ fileId, alt: "media", supportsAllDrives: true }, { responseType: "stream" });
   } catch (error) {
      if ((error as { response?: { status?: number } }).response?.status === 404) return tidakAda();
      throw error;
   }

   return reply
      .header("Content-Type", foto.foto_mime_type ?? "image/jpeg")
      .header("Content-Disposition", "inline")
      .header("Cache-Control", "private, no-store")
      .header("X-Content-Type-Options", "nosniff")
      .send(res.data);
};

/** Admin: lihat pas foto pendaftar. */
export const getFotoAdminService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as { id_pendaftar: string };
   return await kirimFotoDrive(reply, await getFotoRepository(prisma, id_pendaftar));
};

type BodyVerifikasiFoto = { status: "VALID" | "TIDAK_VALID"; catatan?: string | null; diperbarui: string };

class FotoBerganti extends Error {}

/**
 * Admin: tandai pas foto VALID atau TIDAK_VALID.
 * Ditolak bila pendaftar mengganti foto sejak admin memuatnya (`diperbarui` tidak cocok).
 */
export const verifikasiFotoService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as { id_pendaftar: string };
   const body = request.body as BodyVerifikasiFoto;

   const errors = validasiVerifikasi(body);
   if (Object.keys(errors).length > 0) return reply.status(400).send({ success: false, message: "Validasi gagal", errors });

   const pendaftar = await getFotoRepository(prisma, id_pendaftar);
   if (!pendaftar) return reply.status(404).send({ success: false, message: "Data pendaftar tidak ditemukan." });
   if (pendaftar.finalisasi_data !== "IYA") return reply.status(409).send({ success: false, message: "Data pendaftar belum difinalisasi." });
   if (!pendaftar.foto_link_view) return reply.status(404).send({ success: false, message: "Pas foto belum diunggah." });

   try {
      await prisma.$transaction(async (tx) => {
         // Kunci baris: unggah foto yang datang bersamaan menunggu, jadi token yang dicek tetap milik foto yang ditandai.
         // Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE).
         const [baris] = await tx.$queryRaw<{ foto_diperbarui: Date | null }[]>`
            SELECT foto_diperbarui FROM pendaftar WHERE id = ${id_pendaftar}::uuid FOR UPDATE`;
         if (!baris || tokenFoto(baris.foto_diperbarui) !== body.diperbarui) throw new FotoBerganti();

         await tx.pendaftar.update({
            where: { id: id_pendaftar },
            data: {
               status_verifikasi_foto: body.status,
               catatan_verifikasi_foto: body.catatan?.trim() || null,
               foto_diverifikasi_oleh: request.user?.preferred_username,
               foto_diverifikasi_pada: new Date(),
            },
            select: { id: true },
         });
      });
   } catch (error) {
      if (error instanceof FotoBerganti) return reply.status(409).send({ success: false, message: "Foto sudah diganti pendaftar, muat ulang." });
      throw error;
   }

   await Promise.all([forgetByPattern("GET:/pendaftar*"), forgetByPattern(POLA_CACHE_SYARAT_SELEKSI)]);

   return reply.send({ success: true, message: "Verifikasi pas foto disimpan." });
};
