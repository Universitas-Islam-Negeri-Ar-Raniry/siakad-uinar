import { addDays, format } from "date-fns";
import { id } from "date-fns/locale";

export const endpoint = "/jadwal/jadwal-minggu-ini";

export type StatusJadwal = "TERJADWAL" | "DIMULAI" | "SELESAI" | "DIGANTI";

export interface JadwalKuliah {
   id: string;
   tanggal: string;
   sesi: string;
   status_jadwal: StatusJadwal | null;
   rencana_materi: string | null;
   jenis_pertemuan: string;
   jam_mulai: string | null;
   jam_selesai: string | null;
   ruang: {
      kode: string;
      nama: string | null;
   } | null;
   matakuliah: {
      kode: string;
      nama: string;
      sks: string;
   };
   kelas: string;
   dosen: {
      nip_dosen_pengajar: string | null;
      nama_dosen_pengajar: string | null;
   };
}

export interface JadwalMingguIni {
   minggu?: {
      mulai: string;
      selesai: string;
   };
   jadwal?: JadwalKuliah[];
}

/** Parse "YYYY-MM-DD" sebagai tanggal lokal agar tidak bergeser karena timezone. */
export const parseTanggal = (value: string): Date => {
   const [tahun, bulan, tanggal] = value.split("-").map(Number);
   return new Date(tahun, bulan - 1, tanggal);
};

export const toTanggalString = (date: Date): string => format(date, "yyyy-MM-dd");

export const geserMinggu = (senin: string, jumlahMinggu: number): string => toTanggalString(addDays(parseTanggal(senin), jumlahMinggu * 7));

export const formatRentangMinggu = (mulai: string, selesai: string): string => {
   const formatMulai = mulai.slice(0, 4) === selesai.slice(0, 4) ? "dd MMMM" : "dd MMMM yyyy";
   return `${format(parseTanggal(mulai), formatMulai, { locale: id })} - ${format(parseTanggal(selesai), "dd MMMM yyyy", { locale: id })}`;
};

export const formatHari = (tanggal: string): string => format(parseTanggal(tanggal), "EEEE, dd MMMM yyyy", { locale: id });

/** Tujuh hari (Senin–Minggu) beserta jadwalnya, termasuk hari tanpa jadwal. */
export const kelompokkanPerHari = (senin: string, jadwal: JadwalKuliah[]): Array<{ tanggal: string; jadwal: JadwalKuliah[] }> =>
   Array.from({ length: 7 }, (_, index) => {
      const tanggal = toTanggalString(addDays(parseTanggal(senin), index));
      return { tanggal, jadwal: jadwal.filter((item) => item.tanggal === tanggal) };
   });
