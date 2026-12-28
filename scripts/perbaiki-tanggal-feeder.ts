/**
 * Memperbaiki tanggal Feeder yang tersimpan satu hari lebih awal di riwayat_pendidikan dan lulus_do.
 *
 *   bun scripts/perbaiki-tanggal-feeder.ts              uji coba, sesi database read-only
 *   bun scripts/perbaiki-tanggal-feeder.ts --terapkan   menulis perubahan
 *
 * Nilai lama dan baru tiap baris disimpan di folder report/ sebelum ada yang ditulis.
 * Pasang dulu kode parseFeederDate yang baru; sinkron versi lama akan menggeser tanggalnya lagi.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { Prisma, PrismaClient } from "../generated/prisma/client";
import { buatKlienFeeder, FeederLoginError } from "../services/administrasi/helpers/feeder";
import { nilaiKoreksi } from "./lib/koreksi-tanggal";

const PER_HALAMAN = 500;
const PERMINTAAN_PARALEL = 4;
const MAX_PERCOBAAN = 4;

type Kolom = { db: string; feeder: string; isiKosong: boolean };
type Baris = { id: string; id_feeder: string } & Record<string, string | null>;
type Perubahan = { id: string; lama: string | null; baru: string };
type Lainnya = { id: string; db: string | null; feeder: string | null };

const SUMBER = [
   {
      tabel: "riwayat_pendidikan",
      act: "GetListRiwayatPendidikanMahasiswa",
      relasi: "FROM riwayat_pendidikan t WHERE t.id_registrasi_mahasiswa IS NOT NULL",
      idFeeder: "t.id_registrasi_mahasiswa",
      kolom: [{ db: "tanggal_daftar", feeder: "tanggal_daftar", isiKosong: false }] as Kolom[],
   },
   {
      tabel: "lulus_do",
      act: "GetListMahasiswaLulusDO",
      relasi: "FROM lulus_do t JOIN riwayat_pendidikan r ON r.id = t.id_riwayat_pendidikan WHERE r.id_registrasi_mahasiswa IS NOT NULL",
      idFeeder: "r.id_registrasi_mahasiswa",
      kolom: [
         { db: "tanggal_keluar", feeder: "tanggal_keluar", isiKosong: false },
         { db: "tanggal_sk_yudisium", feeder: "tgl_sk_yudisium", isiKosong: false },
         { db: "bulan_awal_bimbingan", feeder: "bln_awal_bimbingan", isiKosong: true },
         { db: "bulan_akhir_bimbingan", feeder: "bln_akhir_bimbingan", isiKosong: true },
      ] as Kolom[],
   },
];

const terapkan = process.argv.includes("--terapkan");
const url = new URL(process.env.DATABASE_URL ?? "");
const prisma = new PrismaClient({
   adapter: new PrismaPg({
      connectionString: url.href,
      options: terapkan ? undefined : "-c default_transaction_read_only=on",
   }),
});
const feeder = buatKlienFeeder();
const signal = new AbortController().signal;

const mintaUlang = async (act: string, ids: string[]) => {
   for (let percobaan = 1; ; percobaan++) {
      try {
         const filter = `id_registrasi_mahasiswa in (${ids.map((id) => `'${id}'`).join(",")})`;
         return await feeder.minta<Record<string, string | null>[]>(act, { filter, limit: PER_HALAMAN * 2 }, signal);
      } catch (error) {
         if (error instanceof FeederLoginError || percobaan === MAX_PERCOBAAN) throw error;
         await Bun.sleep(2000 * percobaan);
      }
   }
};

const periksa = async (sumber: (typeof SUMBER)[number]) => {
   const { tabel, act, relasi, idFeeder, kolom } = sumber;
   const pilihan = kolom.map((k) => `t.${k.db}::text AS ${k.db}`).join(", ");
   const baris = await prisma.$queryRawUnsafe<Baris[]>(
      `SELECT t.id::text AS id, ${idFeeder}::text AS id_feeder, ${pilihan} ${relasi} ORDER BY ${idFeeder}`,
   );

   const jumlah: Record<string, Record<string, number>> = Object.fromEntries(kolom.map((k) => [k.db, {}]));
   const perubahan: Record<string, Perubahan[]> = Object.fromEntries(kolom.map((k) => [k.db, []]));
   const lainnya: Record<string, Lainnya[]> = Object.fromEntries(kolom.map((k) => [k.db, []]));
   let takAda = 0;

   const halaman = Array.from({ length: Math.ceil(baris.length / PER_HALAMAN) }, (_, i) => baris.slice(i * PER_HALAMAN, (i + 1) * PER_HALAMAN));

   const pekerja = Array.from({ length: PERMINTAAN_PARALEL / SUMBER.length }, async () => {
      for (let isi = halaman.shift(); isi; isi = halaman.shift()) {
         const data = await mintaUlang(
            act,
            isi.map((b) => b.id_feeder),
         );
         const petaFeeder = new Map(data.map((d) => [d.id_registrasi_mahasiswa, d]));

         for (const b of isi) {
            const f = petaFeeder.get(b.id_feeder);
            if (!f) {
               takAda++;
               continue;
            }

            for (const k of kolom) {
               const hasil = nilaiKoreksi(b[k.db], f[k.feeder], k.isiKosong);
               jumlah[k.db][hasil.jenis] = (jumlah[k.db][hasil.jenis] ?? 0) + 1;
               if ("baru" in hasil) perubahan[k.db].push({ id: b.id, lama: b[k.db], baru: hasil.baru });
               else if (["beda", "db_kosong", "feeder_kosong"].includes(hasil.jenis))
                  lainnya[k.db].push({ id: b.id, db: b[k.db], feeder: f[k.feeder] ?? null });
            }
         }
      }
   });
   await Promise.all(pekerja);

   return { tabel, total: baris.length, takAda, jumlah, perubahan, lainnya };
};

/** Baris yang berubah sejak dibaca dilewati, karena nilai lamanya tidak lagi cocok. */
const sqlUbah = (tabel: string, kolom: string, isi: Perubahan[]) => {
   const t = Prisma.raw(`"${tabel}"`);
   const k = Prisma.raw(`"${kolom}"`);

   return Prisma.sql`
      UPDATE ${t} t SET ${k} = u.baru, update_at = now() AT TIME ZONE 'UTC'
      FROM jsonb_to_recordset(${JSON.stringify(isi)}::jsonb) AS u(id uuid, lama date, baru date)
      WHERE t.id = u.id AND t.${k} IS NOT DISTINCT FROM u.lama`;
};

try {
   console.log(`${terapkan ? "MENULIS PERUBAHAN" : "UJI COBA (read-only)"} pada ${url.host}${url.pathname}`);

   // Semua data Feeder dibaca dulu: bila satu halaman gagal, tidak ada yang ditulis.
   const hasil = await Promise.all(SUMBER.map(periksa));

   for (const h of hasil) {
      console.log(`\n${h.tabel}: ${h.total} baris, ${h.takAda} tidak ditemukan di Feeder`);
      console.table(h.jumlah);
   }

   const folder = join(import.meta.dir, "../report");
   await mkdir(folder, { recursive: true });
   const cap = new Date().toISOString().replaceAll(/[:.]/g, "-");
   const berkas = join(folder, `perbaikan-tanggal-feeder-${terapkan ? "terapkan" : "uji-coba"}-${cap}.json`);
   await Bun.write(berkas, JSON.stringify({ database: `${url.host}${url.pathname}`, hasil }));
   console.log(`\nRincian: ${berkas}`);

   const tugas = hasil.flatMap((h) => Object.entries(h.perubahan).map(([kolom, isi]) => ({ tabel: h.tabel, kolom, isi })));

   if (terapkan) {
      await prisma.$transaction(
         async (tx) => {
            for (const { tabel, kolom, isi } of tugas) {
               if (isi.length === 0) continue;
               const n = await tx.$executeRaw(sqlUbah(tabel, kolom, isi));
               console.log(`${tabel}.${kolom}: ${n} dari ${isi.length} baris diperbarui`);
            }
         },
         { timeout: 600_000 },
      );
   } else {
      // EXPLAIN memeriksa perintah UPDATE tanpa menjalankannya.
      for (const { tabel, kolom, isi } of tugas) {
         if (isi.length > 0) await prisma.$queryRaw(Prisma.sql`EXPLAIN ${sqlUbah(tabel, kolom, isi.slice(0, 10))}`);
      }
      console.log("Perintah UPDATE sah. Tidak ada data yang diubah.");
   }
} finally {
   await prisma.$disconnect();
}
