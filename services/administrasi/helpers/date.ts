import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

// Aktivasi plugin
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale("id");

const DEFAULT_TIMEZONE = "Asia/Jakarta";

export const DateHelper = {
   /**
    * Mengubah format dari database (UTC) ke format tampilan lokal (WIB)
    * Contoh: 2026-05-09 07:00 -> 09/05/2026 14:00
    */
   toDisplay(date: string | Date | null | undefined, format = "DD/MM/YYYY HH:mm") {
      if (!date) return "-";
      return dayjs.utc(date).tz(DEFAULT_TIMEZONE).format(format);
   },

   /**
    * Mengambil waktu sekarang dalam format Date Object yang sudah disesuaikan
    * untuk dikirim ke Prisma (tetap menjaga integritas UTC)
    */
   now() {
      return dayjs().tz(DEFAULT_TIMEZONE).toDate();
   },

   /**
    * Memformat tanggal ISO sederhana (Tanpa jam)
    */
   formatDate(date: string | Date | null) {
      if (!date) return "-";
      return dayjs(date).format("DD MMMM YYYY");
   },

   /**
    * Format YYYY-MM-DD
    * Cocok untuk:
    * - input type="date"
    * - API payload
    * - filter database
    */
   toISODate(date: string | Date | null | undefined) {
      if (!date) return null;

      return dayjs(date).tz(DEFAULT_TIMEZONE).format("YYYY-MM-DD");
   },
};

export function getTanggalByHari(tanggal: string, hari: number): string {
   const date = dayjs.tz(tanggal, DEFAULT_TIMEZONE);

   if (!date.isValid()) {
      throw new Error("Tanggal tidak valid");
   }

   const currentDay = date.day();
   const difference = (hari - currentDay + 7) % 7;

   return date.add(difference, "day").format("YYYY-MM-DD");
}

/* export const getTanggalByHari = (tanggalMulai: string, idHari: number): string => {
   const tanggal = new Date(tanggalMulai);

   const hariSaatIni = tanggal.getDay();
   const targetHari = idHari === 7 ? 0 : idHari;

   let selisih = targetHari - hariSaatIni;

   if (selisih < 0) {
      selisih += 7;
   }

   tanggal.setDate(tanggal.getDate() + selisih);

   return tanggal.toISOString().split("T")[0];
}; */

export const formatJam = (value: string | Date | null | undefined): string => {
   if (!value) return "-";

   const waktu = dayjs.utc(value);

   return waktu.isValid() ? waktu.format("HH:mm") : "-";
};
