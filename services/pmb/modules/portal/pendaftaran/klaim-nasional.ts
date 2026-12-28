import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { forgetByPattern } from "../../../helpers/redis/cache";
import { POLA_CACHE_KELULUSAN } from "../../kelulusan/aturan";
import { cocokKlaim, normalNomorUjian, PESAN_KLAIM_GAGAL, putusanKlaim } from "../../klaim-nasional/aturan";
import {
   buatPendaftar,
   gagalBuat,
   jalankanBuatPendaftar,
   kirimGagalBuat,
   type GagalBuatPendaftar,
   type HasilBuatPendaftar,
   type PendaftarCreateBody,
} from "../../pendaftar/service";
import type { Db } from "../../pendaftar/repository";
import type { AkunPendaftar } from "./guard";
import { getPendaftaranAkunDiPeriodeRepository } from "./repository";
import { gagal, hariIni } from "./service";

type IsianKlaim = { nomor_ujian: string; tanggal_lahir: string; nama_ibu: string };

const akun = (request: FastifyRequest) => request.akunPendaftar as AkunPendaftar;

const tidakDitemukan = (reply: FastifyReply) => gagal(reply, 404, PESAN_KLAIM_GAGAL);

/** Rate limit klaim: dihitung per akun dan IP; dijalankan sesudah `requireAkunPendaftar` mengisi akun. */
export const rateLimitKlaim = {
   max: 5,
   timeWindow: "15 minutes",
   hook: "preHandler" as const,
   keyGenerator: (req: FastifyRequest) => `${req.akunPendaftar?.id}:${req.ip}`,
};

/** Baris impor yang cocok dengan isian, hanya dari periode klaim yang sedang dibuka. */
const cariBarisKlaim = async (prisma: PrismaClient, input: IsianKlaim) => {
   const nomor = input.nomor_ujian.trim();
   const normal = normalNomorUjian(nomor);
   if (!nomor) return null;

   const hari = new Date(hariIni());
   const kandidat = await prisma.peserta_lulus_nasional.findMany({
      where: {
         // Baris impor bisa menyimpan nol di depan; akhiran + tanggal lahir mempersempit kandidat, `cocokKlaim` memutuskan.
         OR: [{ nomor_ujian: { in: [nomor, normal] } }, { nomor_ujian: { endsWith: normal } }],
         tanggal_lahir: new Date(input.tanggal_lahir),
         periode_pendaftaran: { status: "AKTIF", khusus_klaim: "IYA", tanggal_mulai: { lte: hari }, tanggal_berakhir: { gte: hari } },
      },
      select: {
         id: true,
         id_periode_pendaftaran: true,
         id_jenis_program_periode_pendaftaran: true,
         nomor_ujian: true,
         nama: true,
         tanggal_lahir: true,
         nama_ibu_normal: true,
         id_program_studi: true,
         id_pendaftar: true,
         program_studi: { select: { nama: true } },
         periode_pendaftaran: { select: { gelombang: { select: { nama: true } }, jalur_pendaftaran: { select: { nama: true } } } },
         jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
      },
      take: 50,
   });

   return (
      kandidat.find((k) =>
         cocokKlaim({ nomor_ujian: k.nomor_ujian, tanggal_lahir: DateHelper.toISODate(k.tanggal_lahir) ?? "", nama_ibu_normal: k.nama_ibu_normal }, input),
      ) ?? null
   );
};

const pemilikBaris = async (prisma: Db, id_pendaftar: string | null) =>
   id_pendaftar ? await prisma.pendaftar.findUnique({ where: { id: id_pendaftar }, select: { id_auth_user: true } }) : null;

const putusanUntukAkun = async (
   prisma: PrismaClient,
   baris: { id_pendaftar: string | null; id_periode_pendaftaran: string },
   id_akun: string,
) =>
   putusanKlaim({
      baris,
      pemilik: await pemilikBaris(prisma, baris.id_pendaftar),
      id_akun,
      pendaftaran_akun_di_periode: await getPendaftaranAkunDiPeriodeRepository(prisma, id_akun, baris.id_periode_pendaftaran),
   });

/** Cek isian klaim tanpa mengubah data; mengembalikan ringkasan baris untuk konfirmasi pendaftar. */
export const periksaKlaimService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const input = request.body as IsianKlaim;
   const baris = await cariBarisKlaim(prisma, input);
   if (!baris) return tidakDitemukan(reply);

   const putusan = await putusanUntukAkun(prisma, baris, akun(request).id);
   if (putusan.aksi === "TIDAK_DITEMUKAN") return tidakDitemukan(reply);
   if (putusan.aksi === "SUDAH_DIKLAIM") {
      return reply.status(409).send({ success: false, message: "Data ini sudah Anda klaim.", data: { id: putusan.id } });
   }

   return reply.send({
      success: true,
      data: {
         nama: baris.nama,
         tanggal_lahir: DateHelper.toISODate(baris.tanggal_lahir),
         prodi: baris.program_studi.nama,
         jenis_program: baris.jenis_program_periode_pendaftaran.jenis_program.nama,
         periode: { jalur: baris.periode_pendaftaran.jalur_pendaftaran.nama, gelombang: baris.periode_pendaftaran.gelombang.nama },
      },
   });
};

type HasilKlaim = HasilBuatPendaftar | { status: 404 | 409; message: string; data?: { id: string | null } };

/** Klaim baris impor: kunci baris, buat pendaftar (lunas, tanpa tagihan), pilihan prodi DITERIMA, tandai diklaim; satu transaksi. */
export const klaimNasionalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as IsianKlaim & PendaftarCreateBody & Record<string, unknown>;
   const id_akun = akun(request).id;

   const baris = await cariBarisKlaim(prisma, body);
   if (!baris) return tidakDitemukan(reply);

   const putusan = await putusanUntukAkun(prisma, baris, id_akun);
   if (putusan.aksi === "TIDAK_DITEMUKAN") return tidakDitemukan(reply);
   if (putusan.aksi === "SUDAH_DIKLAIM") {
      return reply.status(409).send({ success: false, message: "Data ini sudah Anda klaim.", data: { id: putusan.id } });
   }

   // Isian dari baris impor menggantikan isian klien.
   const payload = {
      ...body,
      nama_mahasiswa: baris.nama,
      tanggal_lahir: DateHelper.toISODate(baris.tanggal_lahir) ?? body.tanggal_lahir,
      id_periode_pendaftaran: baris.id_periode_pendaftaran,
      id_jenis_program_periode_pendaftaran: baris.id_jenis_program_periode_pendaftaran,
      aktif: "IYA",
      finalisasi_data: "TIDAK",
   } as PendaftarCreateBody;
   delete (payload as Record<string, unknown>).nomor_ujian;
   delete (payload as Record<string, unknown>).nama_ibu;

   const hasil: HasilKlaim = await jalankanBuatPendaftar(prisma, payload, () =>
      prisma.$transaction(async (tx): Promise<HasilKlaim> => {
         // Kunci baris: klaim bersamaan menunggu di sini, lalu melihat `id_pendaftar` sudah terisi.
         // Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE).
         const terkunci = await tx.$queryRaw<{ id_pendaftar: string | null }[]>`
            SELECT id_pendaftar FROM peserta_lulus_nasional WHERE id = ${baris.id}::uuid FOR UPDATE`;
         const kini = terkunci[0];
         if (!kini) return { status: 404, message: PESAN_KLAIM_GAGAL };

         const putusan = putusanKlaim({
            baris: kini,
            pemilik: await pemilikBaris(tx, kini.id_pendaftar),
            id_akun,
            pendaftaran_akun_di_periode: await getPendaftaranAkunDiPeriodeRepository(tx, id_akun, baris.id_periode_pendaftaran),
         });
         if (putusan.aksi === "TIDAK_DITEMUKAN") return { status: 404, message: PESAN_KLAIM_GAGAL };
         if (putusan.aksi === "SUDAH_DIKLAIM") return { status: 409, message: "Data ini sudah Anda klaim.", data: { id: putusan.id } };

         const dibuat = await buatPendaftar(tx, payload, {
            id_auth_user: id_akun,
            izinkanKhususKlaim: true,
            sumber: "IMPORT",
            bayar: { status_bayar_formulir: "IYA" },
            user_modified: request.user?.preferred_username,
         });
         if (gagalBuat(dibuat)) return dibuat;

         await tx.pilihan_prodi_pendaftar.create({
            data: {
               id_pendaftar: dibuat.id,
               id_periode_pendaftaran: baris.id_periode_pendaftaran,
               pilihan_ke: 1,
               id_program_studi: baris.id_program_studi,
               status_lulus: "DITERIMA",
               user_modified: request.user?.preferred_username,
            },
         });
         await tx.peserta_lulus_nasional.update({
            where: { id: baris.id },
            data: { id_pendaftar: dibuat.id, diklaim_pada: new Date(), user_modified: request.user?.preferred_username },
         });

         return dibuat;
      }),
      { status: 404, message: PESAN_KLAIM_GAGAL },
   );

   if ("status" in hasil) {
      if (hasil.status === 404) return tidakDitemukan(reply);
      if ("data" in hasil) return reply.status(hasil.status).send({ success: false, message: hasil.message, data: hasil.data });
      return kirimGagalBuat(reply, hasil as GagalBuatPendaftar);
   }

   await Promise.all(POLA_CACHE_KELULUSAN.map((pola) => forgetByPattern(pola)));
   return reply.send({ success: true, message: "Data berhasil diklaim.", data: { id: hasil.id } });
};
