import { format } from "date-fns";
import { id } from "date-fns/locale";

export const endpoint = "/jadwal/jadwal-semester";

export type StatusJadwal = "TERJADWAL" | "DIMULAI" | "SELESAI" | "DIGANTI";

export interface Ruang {
   kode: string;
   nama: string | null;
}

export interface Dosen {
   nip_dosen_pengajar: string | null;
   nama_dosen_pengajar: string | null;
}

export interface Pertemuan {
   id: string;
   sesi: number;
   tanggal: string | null;
   hari: number;
   nama_hari: string;
   jam_mulai: string | null;
   jam_selesai: string | null;
   ruang: Ruang | null;
   jenis_pertemuan: string;
   termasuk_ujian: boolean;
   status_jadwal: StatusJadwal | null;
   dosen: Dosen;
}

export interface JadwalSemester {
   id: string;
   nama: string;
   matakuliah: {
      kode: string;
      nama: string;
      sks: string;
   };
   dosen: Array<Dosen & { status: string | null }>;
   jadwal_rutin: {
      hari: number;
      nama_hari: string;
      jam_mulai: string | null;
      jam_selesai: string | null;
      ruang: Ruang | null;
      jumlah_pertemuan: number;
   } | null;
   progres: {
      selesai: number;
      total: number;
   };
   pertemuan: Pertemuan[];
}

export interface PeriodeJadwal {
   id_periode: string;
   nama: string;
   status: "AKTIF" | "TIDAK_AKTIF";
}

export const formatJam = (mulai: string | null, selesai: string | null): string =>
   mulai && selesai ? `${mulai} - ${selesai}` : "Jam belum diatur";

export const formatRuang = (ruang: Ruang | null): string =>
   ruang ? [ruang.kode, ruang.nama].filter(Boolean).join(" - ") : "Ruang belum diatur";

export const formatTanggal = (value: string | null): string => {
   if (!value) return "-";

   const [tahun, bulan, tanggal] = value.split("-").map(Number);
   return format(new Date(tahun, bulan - 1, tanggal), "dd MMM yyyy", { locale: id });
};

/** Kelompokkan kelas per hari jadwal rutin; kelas tanpa jadwal masuk "Belum Terjadwal". */
export const kelompokkanPerHari = (kelas: JadwalSemester[]): Array<{ judul: string; kelas: JadwalSemester[] }> => {
   const kelompok = new Map<string, JadwalSemester[]>();

   for (const item of kelas) {
      const judul = item.jadwal_rutin?.nama_hari ?? "Belum Terjadwal";
      kelompok.set(judul, [...(kelompok.get(judul) ?? []), item]);
   }

   // Data dari API sudah terurut berdasarkan hari, sehingga urutan Map mengikuti urutan hari.
   return [...kelompok.entries()].map(([judul, items]) => ({ judul, kelas: items }));
};
