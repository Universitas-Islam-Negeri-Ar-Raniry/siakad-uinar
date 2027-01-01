import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

const TIMEZONE = "Asia/Jakarta";
const NAMA_HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;

/**
 * Nilai kolom DATE dan TIME. Prisma mengetiknya sebagai Date, tetapi extension di prisma/prisma.ts
 * mengubahnya menjadi teks ISO saat runtime. Keduanya tersimpan dalam UTC.
 */
type NilaiWaktu = Date | string;

export const formatTanggal = (tanggal: NilaiWaktu): string => dayjs.utc(tanggal).format("YYYY-MM-DD");

export const formatJam = (waktu: NilaiWaktu): string => dayjs.utc(waktu).format("HH:mm");

/** 1 = Senin ... 7 = Minggu. */
export const getHari = (tanggal: NilaiWaktu) => {
   const hari = ((dayjs.utc(tanggal).day() + 6) % 7) + 1;

   return { hari, nama_hari: NAMA_HARI[hari - 1] };
};

/** Rentang Senin–Minggu yang memuat `tanggal`, atau hari ini (WIB) bila kosong. Null bila tanggalnya tidak ada. */
export const getRentangMinggu = (tanggal = dayjs().tz(TIMEZONE).format("YYYY-MM-DD")) => {
   const acuan = dayjs.utc(tanggal);

   // dayjs menggeser tanggal yang tidak ada (2026-02-30 menjadi 2026-03-02), jadi dicek ulang.
   if (!acuan.isValid() || acuan.format("YYYY-MM-DD") !== tanggal) {
      return null;
   }

   const senin = acuan.subtract(getHari(tanggal).hari - 1, "day");

   return {
      mulai: senin.format("YYYY-MM-DD"),
      selesai: senin.add(6, "day").format("YYYY-MM-DD"),
   };
};
