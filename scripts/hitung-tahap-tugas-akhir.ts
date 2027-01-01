/**
 * Menghitung tugas akhir, jadwal ujian, dan lampiran syarat yang tahapnya bukan milik aturan tugas akhirnya.
 * Hanya membaca (sesi database read-only) dan hanya menampilkan jumlah, tanpa nama, NIM, atau ID.
 *
 *   bun scripts/hitung-tahap-tugas-akhir.ts                              database di .env
 *   bun --env-file=.env.produksi scripts/hitung-tahap-tugas-akhir.ts     database di berkas env lain
 *
 * Database yang dibaca tercetak di baris pertama; pastikan itu yang dimaksud.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { periksaTahapTugasAkhir } from "./lib/tahap-tugas-akhir";

const url = new URL(process.env.DATABASE_URL ?? "");
const prisma = new PrismaClient({
   adapter: new PrismaPg({
      connectionString: url.href,
      connectionTimeoutMillis: 15_000,
      options: "-c default_transaction_read_only=on",
   }),
});

try {
   console.log(`HANYA MEMBACA pada ${url.host}${url.pathname}`);

   const hariIni = new Date(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }));
   // Satu potret data untuk semua query, agar data yang berubah di tengah jalan tidak salah dihitung.
   const hasil = await prisma.$transaction((tx) => periksaTahapTugasAkhir(tx, hariIni), {
      isolationLevel: "RepeatableRead",
      timeout: 120_000,
   });

   console.table(Object.fromEntries(Object.entries(hasil).map(([nama, { perKelompok: _, ...jumlah }]) => [nama, jumlah])));

   for (const [nama, { perKelompok }] of Object.entries(hasil)) {
      for (const [kelompok, jumlah] of Object.entries(perKelompok)) console.log(`${nama} tidak sejalan, ${kelompok}: ${jumlah}`);
   }
} finally {
   await prisma.$disconnect();
}
