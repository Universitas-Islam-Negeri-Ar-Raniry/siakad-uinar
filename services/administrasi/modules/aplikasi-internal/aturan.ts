import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

const ZONA = "Asia/Jakarta";
const FORMAT = "YYYY-MM-DD";

export const MAKS_KUNCI_AKTIF = 2;

export const akhirHariWib = (tanggal: string) => new Date(`${tanggal}T23:59:59.999+07:00`);

/** Membandingkan tanggal kalender WIB; format YYYY-MM-DD aman dibandingkan sebagai teks. */
export const periksaKedaluwarsa = (tanggal: string, sekarang: Date): string | null => {
   const hariIni = dayjs(sekarang).tz(ZONA);

   if (tanggal < hariIni.format(FORMAT)) return "Tanggal kedaluwarsa sudah lewat";
   if (tanggal > hariIni.add(1, "year").format(FORMAT)) return "Masa berlaku maksimal satu tahun";

   return null;
};
