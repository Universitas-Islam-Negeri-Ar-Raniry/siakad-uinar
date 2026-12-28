import { parseTanggal } from "./periode";

const fmtTanggal = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" });
const fmtRupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export function formatTanggal(s: string): string {
   return fmtTanggal.format(parseTanggal(s));
}

/** "8 Juni 2026, 08.00–15.40 WIB" atau "8 Juni 2026 – 9 Juni 2026, 08.00–15.40 WIB". */
export function formatJadwalSeleksi(j: { tanggal_mulai: string; tanggal_selesai: string; jam_mulai: string; jam_selesai: string }): string {
   const tanggal =
      j.tanggal_mulai === j.tanggal_selesai ? formatTanggal(j.tanggal_mulai) : `${formatTanggal(j.tanggal_mulai)} – ${formatTanggal(j.tanggal_selesai)}`;
   const jam = (s: string) => s.replace(":", ".");
   return `${tanggal}, ${jam(j.jam_mulai)}–${jam(j.jam_selesai)} WIB`;
}

export function formatTarif(n: number | null): string {
   if (n === null) return "Biaya belum ditetapkan";
   return fmtRupiah.format(n).replace(/\s/g, "");
}
