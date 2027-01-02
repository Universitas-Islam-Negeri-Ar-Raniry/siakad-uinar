/** Tanggal di sini berupa teks "YYYY-MM-DD" dan dihitung dalam UTC, sehingga tidak bergeser karena zona waktu. */

const toDate = (tanggal: string) => new Date(`${tanggal}T00:00:00Z`);

const format = (tanggal: string, options: Intl.DateTimeFormatOptions) =>
   new Intl.DateTimeFormat("id-ID", { ...options, timeZone: "UTC" }).format(toDate(tanggal));

/** Tanggal hari ini menurut jam perangkat. */
export const hariIni = (sekarang = new Date()): string =>
   [sekarang.getFullYear(), String(sekarang.getMonth() + 1).padStart(2, "0"), String(sekarang.getDate()).padStart(2, "0")].join("-");

export const tambahHari = (tanggal: string, jumlah: number): string => {
   const date = toDate(tanggal);
   date.setUTCDate(date.getUTCDate() + jumlah);

   return date.toISOString().slice(0, 10);
};

/** Hari Senin dari minggu yang memuat `tanggal`. */
export const getSenin = (tanggal: string): string => tambahHari(tanggal, -((toDate(tanggal).getUTCDay() + 6) % 7));

export const formatTanggal = (tanggal: string): string => format(tanggal, { day: "numeric", month: "long", year: "numeric" });

export const formatHariTanggal = (tanggal: string, month: "long" | "short" = "long"): string =>
   format(tanggal, { weekday: "long", day: "numeric", month, year: "numeric" });

/** Bulan dan tahun yang sama hanya ditulis sekali: "1 - 5 September 2026". */
export const formatRentang = (mulai: string, selesai: string): string => {
   if (mulai === selesai) {
      return formatTanggal(mulai);
   }

   const awal =
      mulai.slice(0, 7) === selesai.slice(0, 7)
         ? format(mulai, { day: "numeric" })
         : mulai.slice(0, 4) === selesai.slice(0, 4)
           ? format(mulai, { day: "numeric", month: "long" })
           : formatTanggal(mulai);

   return `${awal} - ${formatTanggal(selesai)}`;
};
