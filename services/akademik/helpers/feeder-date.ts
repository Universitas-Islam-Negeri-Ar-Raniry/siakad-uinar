const POLA_FEEDER = /^(\d{1,2})-(\d{1,2})-(\d{4})$/;
/** Dipakai Feeder untuk bln_awal_bimbingan dan bln_akhir_bimbingan. */
const POLA_ISO = /^(\d{4})-(\d{2})-(\d{2})T00:00:00(?:\.000)?Z$/;

/**
 * Tanggal Feeder sebagai tengah malam UTC, karena Prisma menyimpan kolom @db.Date menurut tanggal UTC.
 * Tengah malam waktu lokal (WIB) akan tersimpan satu hari lebih awal.
 */
export function parseFeederDate(nilai: string | null | undefined): Date | null {
   const teks = nilai?.trim() ?? "";
   const feeder = POLA_FEEDER.exec(teks);
   const iso = POLA_ISO.exec(teks);

   const bagian = feeder ? [feeder[3], feeder[2], feeder[1]] : iso?.slice(1);
   if (!bagian) return null;

   const [y, m, d] = bagian.map(Number);
   const date = new Date(Date.UTC(y, m - 1, d));
   // 31-02 bergeser ke Maret, jadi hasilnya dibandingkan lagi dengan nilai asal.
   if (date.getUTCDate() !== d || date.getUTCMonth() !== m - 1 || date.getUTCFullYear() !== y) return null;

   return date;
}
