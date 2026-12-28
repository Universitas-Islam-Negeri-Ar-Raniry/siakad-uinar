import { format } from "date-fns";
import { id } from "date-fns/locale";
import type { KartuHasilStudi } from "../hasil-studi/kartu-hasil-studi/utils";
import type { KalenderAkademik } from "../jadwal/kalender-akademik/utils";
import type { JadwalKuliah } from "../jadwal/jadwal-minggu-ini/utils";

export { endpoint as endpointKartuHasilStudi } from "../hasil-studi/kartu-hasil-studi/utils";
export { endpoint as endpointTranskrip } from "../hasil-studi/transkrip/utils";
export { endpoint as endpointJadwalMingguIni } from "../jadwal/jadwal-minggu-ini/utils";
export { endpoint as endpointKalenderAkademik } from "../jadwal/kalender-akademik/utils";
export { endpoint as endpointPengumuman } from "../jadwal/pengumuman/utils";
export { endpoint as endpointPengisianKrs } from "../akademik/pengisian-krs/utils";

export const JUMLAH_JADWAL = 3;
export const JUMLAH_PENGUMUMAN = 3;
export const JUMLAH_AGENDA = 4;
export const JUMLAH_SEMESTER_GRAFIK = 6;

/** Indeks prestasi dari API berupa string desimal; tampilkan dua angka di belakang koma gaya Indonesia. */
export const formatIndeks = (value: string | number | null | undefined): string => {
   if (value === null || value === undefined || value === "") return "-";

   const angka = Number(value);

   return Number.isFinite(angka) ? angka.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "-";
};

export type IpsSemester = { id_periode: string; label: string; ips: number };

/** IPS per periode (lama → baru), hanya periode yang sudah punya IPS. */
export const getIpsPerSemester = (khs: KartuHasilStudi[]): IpsSemester[] =>
   khs
      .filter((item) => item.status_semester?.ips != null && item.status_semester.ips !== "")
      .map((item) => ({
         id_periode: String(item.id_periode),
         label: item.status_semester?.semester ? `Smt ${item.status_semester.semester}` : item.periode.nama,
         ips: Number(item.status_semester?.ips),
      }))
      .sort((a, b) => a.id_periode.localeCompare(b.id_periode))
      .slice(-JUMLAH_SEMESTER_GRAFIK);

/**
 * IPK dari status semester periode terbaru yang sudah punya IPK. Sumber ini dipakai lebih dulu karena
 * ringkasan transkrip bernilai 0 selama nilai mata kuliah di transkrip belum terisi.
 */
export const getIpkTerakhir = (khs: KartuHasilStudi[]): number | null => {
   const terbaru = [...khs]
      .filter((item) => item.status_semester?.ipk != null && item.status_semester.ipk !== "")
      .sort((a, b) => String(b.id_periode).localeCompare(String(a.id_periode)))[0];

   return terbaru ? Number(terbaru.status_semester?.ipk) : null;
};

/** Jadwal mulai hari ini yang belum selesai, urut tanggal lalu jam. */
export const getJadwalTerdekat = (jadwal: JadwalKuliah[], hariIni: string): JadwalKuliah[] =>
   jadwal
      .filter((item) => item.tanggal >= hariIni && item.status_jadwal !== "SELESAI")
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || (a.jam_mulai ?? "").localeCompare(b.jam_mulai ?? ""))
      .slice(0, JUMLAH_JADWAL);

/** Kegiatan kalender yang sedang berlangsung atau akan datang. */
export const getAgendaTerdekat = (kalender: KalenderAkademik[], hariIni: string): KalenderAkademik[] =>
   kalender
      .filter((item) => item.tanggal_selesai >= hariIni)
      .sort((a, b) => a.tanggal_mulai.localeCompare(b.tanggal_mulai))
      .slice(0, JUMLAH_AGENDA);

const parseTanggal = (value: string): Date => {
   const [tahun, bulan, tanggal] = value.slice(0, 10).split("-").map(Number);
   return new Date(tahun, bulan - 1, tanggal);
};

export const formatBulanSingkat = (value: string): string => format(parseTanggal(value), "MMM", { locale: id }).toUpperCase();

export const formatTanggalAngka = (value: string): string => format(parseTanggal(value), "d");

export const formatHariTanggal = (value: string): string => format(parseTanggal(value), "EEEE, d MMMM yyyy", { locale: id });

export const formatTanggalPengumuman = (value: Date | string | undefined): string =>
   value ? format(new Date(value), "d MMMM yyyy", { locale: id }) : "";
