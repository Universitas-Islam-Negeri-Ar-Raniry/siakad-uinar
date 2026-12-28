import type { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { buatPdf } from "../../../lib/pdf";
import { alasanTolakKonfirmasi, faseDaftarUlang, kunciDaftarUlangOrang, POLA_CACHE_DAFTAR_ULANG, statusDaftarUlang, validasiKuesioner, type JawabanMasuk, type SyaratKonfirmasi } from "../../daftar-ulang/aturan";
import { dokumenBuktiDaftarUlang } from "../../daftar-ulang/dokumen";
import { getBarisProdiDiterimaRepository, getPertanyaanPeriodeRepository } from "../../daftar-ulang/repository";
import { getStatusVerifikasiPendaftarRepository } from "../../pendaftar/repository";
import { getPenetapanRepository, hariIniLokal } from "../../kelulusan/repository";
import type { AksesPendaftar } from "./repository";
import { forgetByPattern } from "../../../helpers/redis/cache";
import { gagal, muatAkses } from "./service";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;

const uuid = { type: "string", format: "uuid" } as const;

/** Body konfirmasi: jawaban kuesioner; pilihan untuk tunggal/ganda, teks untuk pertanyaan terbuka. */
export const payloadKonfirmasiDaftarUlang = {
   type: "object",
   required: ["jawaban"],
   additionalProperties: false,
   properties: {
      jawaban: {
         type: "array",
         maxItems: 200,
         items: {
            type: "object",
            required: ["id_kuesioner_pmb"],
            additionalProperties: false,
            properties: {
               id_kuesioner_pmb: uuid,
               id_pilihan: { type: "array", maxItems: 50, items: uuid },
               teks: { type: ["string", "null"], maxLength: 2000 },
            },
         },
      },
   },
};

/** Konteks daftar ulang pendaftar: kelulusan diumumkan, prodi diterima, rentang tanggal, baris daftar ulang. */
const muatKonteks = async (prisma: PrismaClient, akses: AksesPendaftar) => {
   const [penetapan, pendaftar] = await Promise.all([
      getPenetapanRepository(prisma, akses.id_jenis_program_periode_pendaftaran),
      prisma.pendaftar.findUnique({
         where: { id: akses.id },
         select: {
            pilihan_prodi_pendaftar: { where: { status_lulus: "DITERIMA" }, select: { id_program_studi: true } },
            periode_pendaftaran: { select: { tanggal_awal_daftar_ulang: true, tanggal_akhir_daftar_ulang: true } },
            daftar_ulang_pendaftar: { select: { dikonfirmasi_pada: true, lunas_pada: true, nim: true } },
            pembatalan_nim_pendaftar: { select: { id: true } },
         },
      }),
   ]);
   const idProdi = pendaftar?.pilihan_prodi_pendaftar[0]?.id_program_studi ?? null;
   return {
      diumumkan: Boolean(penetapan?.diumumkan),
      idProdi,
      awal: DateHelper.toISODate(pendaftar?.periode_pendaftaran.tanggal_awal_daftar_ulang) ?? "",
      akhir: DateHelper.toISODate(pendaftar?.periode_pendaftaran.tanggal_akhir_daftar_ulang) ?? "",
      baris: pendaftar?.daftar_ulang_pendaftar ?? null,
      nimDibatalkan: Boolean(pendaftar?.pembatalan_nim_pendaftar),
   };
};

/** Jumlah daftar ulang milik pendaftaran lain dari orang yang sama (NIK atau akun sama). */
const hitungDaftarUlangLain = async (db: PrismaClient | Prisma.TransactionClient, akses: AksesPendaftar) => {
   const orang = [...(akses.nik.trim() ? [{ nik: akses.nik }] : []), ...(akses.id_auth_user ? [{ id_auth_user: akses.id_auth_user }] : [])];
   if (orang.length === 0) return 0;
   return await db.daftar_ulang_pendaftar.count({ where: { id_pendaftar: { not: akses.id }, pendaftar: { OR: orang } } });
};

/** Susun `SyaratKonfirmasi` dari konteks; dipakai konfirmasi dan detail portal agar aturannya satu sumber. */
const muatSyaratKonfirmasi = async (prisma: PrismaClient, akses: AksesPendaftar, k: Awaited<ReturnType<typeof muatKonteks>>) => {
   const [barisProdi, status, lain] = await Promise.all([
      k.idProdi === null
         ? Promise.resolve([])
         : getBarisProdiDiterimaRepository(prisma, {
              id_periode_pendaftaran: akses.periode_pendaftaran.id,
              id_jenis_program_periode_pendaftaran: akses.id_jenis_program_periode_pendaftaran,
              id_program_studi: k.idProdi,
           }),
      getStatusVerifikasiPendaftarRepository(prisma, [akses.id]),
      hitungDaftarUlangLain(prisma, akses),
   ]);
   const syarat: SyaratKonfirmasi = {
      aktif: akses.aktif === "IYA",
      diumumkan: k.diumumkan,
      diterima: k.idProdi !== null,
      final: akses.finalisasi_data === "IYA",
      berkasTerverifikasi: status.get(akses.id) === "TERVERIFIKASI",
      sudahDaftarUlangLain: lain > 0,
      sudahKonfirmasi: k.baris !== null,
      jumlahBarisProdi: barisProdi.length,
      hari: hariIniLokal(),
      awal: k.awal,
      akhir: k.akhir,
   };
   return { syarat, barisProdi };
};

/** Bagian daftar ulang di detail portal; `null` sebelum diumumkan atau bila tidak diterima. */
export const daftarUlangPendaftar = async (prisma: PrismaClient, akses: AksesPendaftar) => {
   const k = await muatKonteks(prisma, akses);
   if (!k.diumumkan || k.idProdi === null) return null;
   const fase = faseDaftarUlang({ hari: hariIniLokal(), awal: k.awal, akhir: k.akhir });
   // NIM yang dibatalkan (pengunduran diri) tidak ditampilkan lagi ke pendaftar.
   if (k.nimDibatalkan) {
      return {
         fase,
         tanggal_awal: k.awal,
         tanggal_akhir: k.akhir,
         status: "DIBATALKAN" as const,
         alasan_tolak: null,
         nim: null,
         dikonfirmasi_pada: k.baris?.dikonfirmasi_pada ?? null,
         lunas_pada: null,
      };
   }
   const status = statusDaftarUlang(k.baris);
   const alasan_tolak = fase === "DIBUKA" && status === "BELUM" ? alasanTolakKonfirmasi((await muatSyaratKonfirmasi(prisma, akses, k)).syarat) : null;
   return {
      fase,
      tanggal_awal: k.awal,
      tanggal_akhir: k.akhir,
      status,
      alasan_tolak,
      nim: k.baris?.nim ?? null,
      dikonfirmasi_pada: k.baris?.dikonfirmasi_pada ?? null,
      lunas_pada: k.baris?.lunas_pada ?? null,
   };
};

/** Pertanyaan kuesioner periode dan jawaban tersimpan pendaftar. */
export const getKuesionerDaftarUlangService: Handler = async (prisma, request, reply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;

   const [pertanyaan, tersimpan] = await Promise.all([
      getPertanyaanPeriodeRepository(prisma, akses.periode_pendaftaran.id),
      prisma.jawaban_kuesioner_pendaftar.findMany({
         where: { id_pendaftar: akses.id },
         select: { id_kuesioner_pmb: true, id_pilihan_jawaban_kuesioner_pmb: true, jawaban_teks: true },
      }),
   ]);
   const jawaban: JawabanMasuk[] = pertanyaan
      .map((q): JawabanMasuk | null => {
         const baris = tersimpan.filter((j) => j.id_kuesioner_pmb === q.id);
         if (baris.length === 0) return null;
         return q.jenis === "pertanyaan_terbuka"
            ? { id_kuesioner_pmb: q.id, teks: baris[0].jawaban_teks }
            : { id_kuesioner_pmb: q.id, id_pilihan: baris.flatMap((b) => (b.id_pilihan_jawaban_kuesioner_pmb ? [b.id_pilihan_jawaban_kuesioner_pmb] : [])) };
      })
      .filter((j): j is JawabanMasuk => j !== null);

   return reply.send({
      success: true,
      data: {
         pertanyaan: pertanyaan.map((q) => ({ id: q.id, kode: q.kode, pertanyaan: q.pertanyaan, jenis: q.jenis, wajib: q.wajib, pilihan: q.pilihan_detail })),
         jawaban,
      },
   });
};

/** Konfirmasi daftar ulang: simpan jawaban kuesioner dan baris daftar ulang dalam satu transaksi. */
export const konfirmasiDaftarUlangService: Handler = async (prisma, request, reply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;

   const k = await muatKonteks(prisma, akses);
   const { syarat, barisProdi } = await muatSyaratKonfirmasi(prisma, akses, k);
   const alasan = alasanTolakKonfirmasi(syarat);
   if (alasan) return gagal(reply, 409, alasan);

   const { jawaban } = request.body as { jawaban: JawabanMasuk[] };
   const idPeriode = akses.periode_pendaftaran.id;

   try {
      let lainTerkonfirmasi = false;
      const errors = await prisma.$transaction(async (tx) => {
         // Kunci kuesioner periode agar admin tidak melepas kuesioner di antara validasi dan simpan jawaban.
         // Raw SQL (juga advisory lock di bawah): Prisma tidak punya FOR SHARE maupun advisory lock. Nilai dikirim sebagai parameter.
         await tx.$queryRaw`SELECT id FROM kuesioner_pendaftaran WHERE id_periode_pendaftaran = ${idPeriode}::uuid FOR SHARE`;
         const pertanyaan = await getPertanyaanPeriodeRepository(tx, idPeriode);
         const { errors, baris } = validasiKuesioner(pertanyaan, jawaban);
         if (Object.keys(errors).length > 0) return errors;

         // Serialkan konfirmasi per orang (NIK/akun): unik id_pendaftar saja tidak mencegah dua pendaftaran orang yang sama.
         for (const kunci of kunciDaftarUlangOrang(akses)) await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${kunci}))`;
         if ((await hitungDaftarUlangLain(tx, akses)) > 0) {
            lainTerkonfirmasi = true;
            return null;
         }

         await tx.daftar_ulang_pendaftar.create({
            data: { id_pendaftar: akses.id, id_program_studi_pendaftaran: barisProdi[0].id, user_modified: "portal" },
         });
         await tx.jawaban_kuesioner_pendaftar.deleteMany({ where: { id_pendaftar: akses.id } });
         if (baris.length > 0) await tx.jawaban_kuesioner_pendaftar.createMany({ data: baris.map((b) => ({ ...b, id_pendaftar: akses.id })) });
         return null;
      });
      if (lainTerkonfirmasi) return gagal(reply, 409, "Anda sudah melakukan daftar ulang pada pendaftaran lain.");
      if (errors) return gagal(reply, 400, "Kuesioner belum lengkap.", errors);
   } catch (error) {
      // Konfirmasi ganda yang bersamaan: baris kedua ditolak unique id_pendaftar.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return gagal(reply, 409, "Daftar ulang sudah dikonfirmasi.");
      // Pilihan jawaban dihapus admin di tengah konfirmasi.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") return gagal(reply, 409, "Kuesioner baru saja diubah panitia. Muat ulang lalu coba lagi.");
      throw error;
   }

   // Daftar admin periode (tab Daftar Ulang) dan detail pendaftar sama-sama berubah.
   await Promise.all(POLA_CACHE_DAFTAR_ULANG.map((pola) => forgetByPattern(pola)));
   return reply.send({ success: true, message: "Daftar ulang berhasil dikonfirmasi. Selesaikan pembayaran daftar ulang." });
};

/** PDF bukti daftar ulang; hanya bila sudah lunas (NIM terbit). */
export const buktiDaftarUlangService: Handler = async (prisma, request, reply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;

   const p = await prisma.pendaftar.findUnique({
      where: { id: akses.id },
      select: {
         kode_pendaftar: true,
         nama_mahasiswa: true,
         pembatalan_nim_pendaftar: { select: { id: true } },
         daftar_ulang_pendaftar: {
            select: {
               nim: true,
               lunas_pada: true,
               program_studi_pendaftaran: {
                  select: {
                     program_studi: { select: { nama: true } },
                     jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
                     periode_pendaftaran: { select: { periode: { select: { nama: true } }, jalur_pendaftaran: { select: { nama: true } } } },
                  },
               },
            },
         },
      },
   });
   const du = p?.daftar_ulang_pendaftar;
   if (p?.pembatalan_nim_pendaftar) return gagal(reply, 409, "NIM Anda telah dibatalkan.");
   if (!p || !du?.nim || !du.lunas_pada) return gagal(reply, 409, "Bukti daftar ulang belum tersedia.");

   const psp = du.program_studi_pendaftaran;
   const pdf = await buatPdf(
      dokumenBuktiDaftarUlang({
         nama: p.nama_mahasiswa,
         kode: p.kode_pendaftar,
         nim: du.nim,
         prodi: psp.program_studi.nama,
         jenis_program: psp.jenis_program_periode_pendaftaran.jenis_program.nama,
         periode: `${psp.periode_pendaftaran.jalur_pendaftaran.nama} — ${psp.periode_pendaftaran.periode.nama}`,
         tanggal_lunas: DateHelper.toISODate(du.lunas_pada) ?? "",
         tanggal_cetak: hariIniLokal(),
      }),
   );
   return reply
      .header("Content-Type", "application/pdf")
      .header("Content-Disposition", `inline; filename="bukti-daftar-ulang-${du.nim}.pdf"`)
      .header("Cache-Control", "private, no-store")
      .send(pdf);
};
