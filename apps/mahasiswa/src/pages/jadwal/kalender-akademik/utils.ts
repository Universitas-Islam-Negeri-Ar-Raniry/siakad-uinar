import { format } from "date-fns";
import { id } from "date-fns/locale";

export const endpoint = "/jadwal/kalender-akademik";

export interface PeriodeKalender {
   id_periode: string;
   nama: string;
   status: "AKTIF" | "TIDAK_AKTIF";
}

export interface KalenderAkademik {
   id: string;
   tanggal_mulai: string;
   tanggal_selesai: string;
   keterangan: string | null;
   kegiatan_akademik: {
      nama: string;
   };
   libur_akademik: {
      nama: string;
   } | null;
}

export type StatusKegiatan = "BERLANGSUNG" | "AKAN_DATANG" | "SELESAI";

const toLocalDate = (value: string): Date => {
   const [tahun, bulan, tanggal] = value.split("-").map(Number);
   return new Date(tahun, bulan - 1, tanggal);
};

/**
 * Tanggal dari API berformat YYYY-MM-DD tanpa zona waktu, sehingga
 * dibandingkan sebagai string agar tidak bergeser karena timezone.
 */
export const getStatusKegiatan = (item: KalenderAkademik, today = format(new Date(), "yyyy-MM-dd")): StatusKegiatan => {
   if (today < item.tanggal_mulai) return "AKAN_DATANG";
   if (today > item.tanggal_selesai) return "SELESAI";
   return "BERLANGSUNG";
};

export const formatRentangTanggal = (mulai: string, selesai: string): string => {
   const tanggalMulai = toLocalDate(mulai);
   const tanggalSelesai = toLocalDate(selesai);

   if (mulai === selesai) {
      return format(tanggalMulai, "dd MMMM yyyy", { locale: id });
   }

   const sameYear = tanggalMulai.getFullYear() === tanggalSelesai.getFullYear();
   const sameMonth = sameYear && tanggalMulai.getMonth() === tanggalSelesai.getMonth();

   const formatMulai = sameMonth ? "dd" : sameYear ? "dd MMMM" : "dd MMMM yyyy";

   return `${format(tanggalMulai, formatMulai, { locale: id })} - ${format(tanggalSelesai, "dd MMMM yyyy", { locale: id })}`;
};
