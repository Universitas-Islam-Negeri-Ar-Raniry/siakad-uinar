import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../generated/prisma/client";
import { forgetByPattern } from "../../helpers/redis/cache";
import { extractGoogleDriveFileId, getDrive } from "../../lib/google-drive";
import { validasiVerifikasi, type StatusVerifikasi } from "./verifikasi-berkas";
import { POLA_CACHE_REKOMENDASI } from "../kelulusan/aturan";
import { POLA_CACHE_SYARAT_SELEKSI } from "../seleksi/syarat-seleksi/aturan";
import { antrekanEmail } from "../notifikasi/outbox";

/** Kode jenis syarat seleksi "Administrasi" pada tabel `jenis_syarat_seleksi`. */
export const KODE_SYARAT_ADMINISTRASI = "ADM";

/** Kode jenis syarat seleksi "Daftar Ulang" pada tabel `jenis_syarat_seleksi`. */
export const KODE_SYARAT_DAFTAR_ULANG = "DFU";

export type ParamsBerkas = { id_pendaftar: string; id_syarat_pendaftaran: string };

/** Syarat satu jenis (kode `jenis_syarat_seleksi`) pada periode pendaftar. */
export const whereSyaratJenis = (id_pendaftar: string, kode: string) => ({
   jenis_syarat_seleksi: { kode },
   periode_pendaftaran: { pendaftar: { some: { id: id_pendaftar } } },
});

/** Syarat administrasi pada periode pendaftar. */
export const whereSyaratAdministrasi = (id_pendaftar: string) => whereSyaratJenis(id_pendaftar, KODE_SYARAT_ADMINISTRASI);

/**
 * Versi berkas yang dilihat admin; `null` bila tanggal tidak tercatat.
 * Ekstensi Prisma mengubah Date hasil query menjadi string ISO, jadi keduanya diterima.
 */
const tokenBerkas = (berkas: { update_at: Date | string | null; create_at: Date | string | null }) => {
   const waktu = berkas.update_at ?? berkas.create_at;
   return waktu ? new Date(waktu).toISOString() : null;
};

/** Syarat satu jenis (bawaan: administrasi) pada periode pendaftar beserta berkas yang sudah dikirim. */
export const getBerkasRepository = async (prisma: PrismaClient, id_pendaftar: string, kode: string = KODE_SYARAT_ADMINISTRASI) => {
   const rows = await prisma.syarat_pendaftaran.findMany({
      where: whereSyaratJenis(id_pendaftar, kode),
      select: {
         id: true,
         wajib: true,
         syarat_seleksi: { select: { kode: true, nama: true, tipe_syarat: true, link_file_template: true } },
         berkas_pendaftar: {
            where: { id_pendaftar },
            select: {
               id: true,
               nama_berkas: true,
               mime_type: true,
               link_view: true,
               create_at: true,
               update_at: true,
               status_verifikasi: true,
               catatan_verifikasi: true,
               diverifikasi_oleh: true,
               diverifikasi_pada: true,
               verifikasi_berkas_pendaftar: {
                  select: { id: true, status: true, catatan: true, nama_berkas: true, link_view: true, user_modified: true, create_at: true },
                  orderBy: { create_at: "desc" },
               },
            },
         },
      },
      orderBy: { syarat_seleksi: { kode: "asc" } },
   });

   return rows.map(({ berkas_pendaftar, syarat_seleksi, ...syarat }) => {
      const berkas = berkas_pendaftar[0];
      const link = syarat_seleksi.tipe_syarat === "link";
      const status_tampil: StatusVerifikasi | "BELUM_DIUNGGAH" | null = berkas
         ? berkas.status_verifikasi
         : syarat.wajib === "IYA"
           ? "BELUM_DIUNGGAH"
           : null;
      return {
         ...syarat,
         syarat_seleksi,
         status_tampil,
         // Tautan Drive berkas unggahan tidak dikirim: berkas diunduh lewat endpoint `unduh` yang dijaga autentikasi.
         berkas: berkas
            ? {
                 id: berkas.id,
                 nama_berkas: berkas.nama_berkas,
                 mime_type: berkas.mime_type,
                 link: link ? berkas.link_view : null,
                 // Juga token konkurensi verifikasi: berubah setiap kali pendaftar mengganti berkas.
                 diperbarui: tokenBerkas(berkas),
                 status_verifikasi: berkas.status_verifikasi,
                 catatan_verifikasi: berkas.catatan_verifikasi,
                 diverifikasi_oleh: berkas.diverifikasi_oleh,
                 diverifikasi_pada: berkas.diverifikasi_pada,
                 riwayat: berkas.verifikasi_berkas_pendaftar,
              }
            : null,
      };
   });
};

/** Satu syarat satu jenis (bawaan: administrasi) milik periode pendaftar beserta berkasnya; `null` bila syarat bukan milik periode itu. */
export const getSyaratBerkasRepository = async (
   prisma: PrismaClient,
   { id_pendaftar, id_syarat_pendaftaran }: ParamsBerkas,
   kode: string = KODE_SYARAT_ADMINISTRASI,
) =>
   await prisma.syarat_pendaftaran.findFirst({
      where: { id: id_syarat_pendaftaran, ...whereSyaratJenis(id_pendaftar, kode) },
      select: {
         id: true,
         wajib: true,
         syarat_seleksi: { select: { tipe_syarat: true } },
         berkas_pendaftar: {
            where: { id_pendaftar },
            select: {
               id: true,
               link_view: true,
               link_download: true,
               nama_berkas: true,
               mime_type: true,
               status_verifikasi: true,
               create_at: true,
               update_at: true,
            },
         },
      },
   });

/** Alirkan berkas unggahan dari Drive ke klien; 404 bila belum ada, berupa tautan, atau sudah hilang di Drive. */
export const kirimBerkasDrive = async (reply: FastifyReply, syarat: Awaited<ReturnType<typeof getSyaratBerkasRepository>>) => {
   const berkas = syarat?.berkas_pendaftar[0];
   const fileId = berkas ? extractGoogleDriveFileId(berkas.link_view) : null;
   const tidakAda = () => reply.status(404).send({ success: false, message: "Berkas tidak ditemukan." });
   if (!berkas || !fileId) return tidakAda();

   let res;
   try {
      res = await getDrive().files.get({ fileId, alt: "media", supportsAllDrives: true }, { responseType: "stream" });
   } catch (error) {
      if ((error as { response?: { status?: number } }).response?.status === 404) return tidakAda();
      throw error;
   }
   const nama = (berkas.nama_berkas ?? "berkas").replace(/["\r\n]/g, "");

   return reply
      .header("Content-Type", berkas.mime_type ?? "application/octet-stream")
      .header("Content-Disposition", `inline; filename*=UTF-8''${encodeURIComponent(nama)}`)
      .header("Cache-Control", "private, no-store")
      .header("X-Content-Type-Options", "nosniff")
      .send(res.data);
};

/** Admin: daftar berkas administrasi pendaftar. */
export const getBerkasAdminService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as { id_pendaftar: string };
   if (!(await prisma.pendaftar.count({ where: { id: id_pendaftar } }))) {
      return reply.status(404).send({ success: false, message: "Data pendaftar tidak ditemukan." });
   }
   return reply.send({ success: true, data: { berkas: await getBerkasRepository(prisma, id_pendaftar) } });
};

/** Admin: unduh satu berkas pendaftar. */
export const unduhBerkasAdminService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) =>
   await kirimBerkasDrive(reply, await getSyaratBerkasRepository(prisma, request.params as ParamsBerkas));

type BodyVerifikasi = { status: "VALID" | "TIDAK_VALID"; catatan?: string | null; id_berkas: string; diperbarui: string };

class BerkasBerganti extends Error {}

/**
 * Admin: tandai satu berkas VALID atau TIDAK_VALID dan catat riwayatnya dalam satu transaksi.
 * Ditolak bila berkas sudah diganti pendaftar sejak admin memuatnya (`id_berkas`/`diperbarui` tidak cocok).
 */
export const verifikasiBerkasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsBerkas;
   const body = request.body as BodyVerifikasi;

   const errors = validasiVerifikasi(body);
   if (Object.keys(errors).length > 0) return reply.status(400).send({ success: false, message: "Validasi gagal", errors });

   const pendaftar = await prisma.pendaftar.findUnique({ where: { id: params.id_pendaftar }, select: { finalisasi_data: true } });
   if (!pendaftar) return reply.status(404).send({ success: false, message: "Data pendaftar tidak ditemukan." });
   if (pendaftar.finalisasi_data !== "IYA") return reply.status(409).send({ success: false, message: "Data pendaftar belum difinalisasi." });

   const syarat = await getSyaratBerkasRepository(prisma, params);
   if (!syarat?.berkas_pendaftar[0]) return reply.status(404).send({ success: false, message: "Berkas tidak ditemukan." });

   const catatan = body.catatan?.trim() || null;
   const diverifikasiPada = new Date();
   try {
      await prisma.$transaction(async (tx) => {
         // Kunci baris dulu: upsert pendaftar yang datang bersamaan menunggu sampai verifikasi ini selesai,
         // jadi token yang dicek di bawah tetap milik berkas yang benar-benar ditandai.
         // Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE).
         await tx.$queryRaw`SELECT id FROM berkas_pendaftar WHERE id_pendaftar = ${params.id_pendaftar}::uuid AND id_syarat_pendaftaran = ${syarat.id}::uuid FOR UPDATE`;
         const berkas = await tx.berkas_pendaftar.findUnique({
            where: { id_pendaftar_id_syarat_pendaftaran: { id_pendaftar: params.id_pendaftar, id_syarat_pendaftaran: syarat.id } },
            select: { id: true, nama_berkas: true, link_view: true, create_at: true, update_at: true },
         });
         if (!berkas || berkas.id !== body.id_berkas || tokenBerkas(berkas) !== body.diperbarui) throw new BerkasBerganti();

         // update_at sengaja tidak diubah: kolom itu penanda versi berkas dari pendaftar.
         await tx.berkas_pendaftar.update({
            where: { id: berkas.id },
            data: {
               status_verifikasi: body.status,
               catatan_verifikasi: catatan,
               diverifikasi_oleh: request.user?.preferred_username,
               diverifikasi_pada: diverifikasiPada,
            },
         });
         await tx.verifikasi_berkas_pendaftar.create({
            data: {
               id_berkas_pendaftar: berkas.id,
               status: body.status,
               catatan,
               nama_berkas: berkas.nama_berkas,
               link_view: syarat.syarat_seleksi.tipe_syarat === "link" ? berkas.link_view : null,
               user_modified: request.user?.preferred_username,
            },
         });
         if (body.status === "TIDAK_VALID" && catatan) {
            await antrekanEmail(tx, [
               {
                  jenis: "berkas_perlu_perbaikan",
                  id_pendaftar: params.id_pendaftar,
                  id_syarat_pendaftaran: syarat.id,
                  catatan,
                  event_key: `berkas-perlu-perbaikan:${berkas.id}:${diverifikasiPada.toISOString()}`,
               },
            ]);
         }
      });
   } catch (error) {
      if (error instanceof BerkasBerganti) {
         return reply.status(409).send({ success: false, message: "Berkas sudah diganti pendaftar, muat ulang." });
      }
      throw error;
   }

   // Status verifikasi menentukan siapa peserta di halaman rekomendasi prodi.
   await Promise.all([forgetByPattern("GET:/pendaftar*"), forgetByPattern(POLA_CACHE_REKOMENDASI), forgetByPattern(POLA_CACHE_SYARAT_SELEKSI)]);

   return reply.send({ success: true, message: "Verifikasi berkas disimpan." });
};
