import { POLA_CACHE_REGISTRASI_ULANG } from "../daftar-ulang/aturan";

/** Tahapan (jadwal) yang memberi nilai untuk satu jenis program. `persentase` = bobot 0–100. */
export type TahapanBernilai = { id_jadwal: string; nama: string; persentase: number; wajib: boolean };
export type NilaiPeserta = { id_jadwal: string; hadir: boolean; nilai: number | null };
export type PendaftarUsulan = { id: string; kode: string; pilihan: { pilihan_ke: number; id_program_studi: string }[]; nilai: NilaiPeserta[] };
export type Usulan = { id_pendaftar: string; nilai_akhir: number | null; peringkat: number | null; id_program_studi: string | null; alasan: string | null };

export const TANPA_TAHAPAN = "Tidak ada tahapan bernilai; putuskan manual.";
const KUOTA_PENUH = "Kuota pilihan penuh.";

/**
 * Nilai akhir berbobot. Tidak hadir di tahapan tidak wajib = 0; tidak hadir di tahapan wajib atau nilai kosong
 * membuat pendaftar tidak diperingkat (`nilai: null` dengan alasan). Dihitung dalam bilangan bulat agar tidak ada
 * galat pembulatan float, lalu dibulatkan dua desimal.
 */
export const nilaiAkhir = (tahapan: TahapanBernilai[], nilai: NilaiPeserta[]): { nilai: number | null; alasan: string | null } => {
   const byJadwal = new Map(nilai.map((n) => [n.id_jadwal, n]));
   let total = 0;
   for (const t of tahapan) {
      const n = byJadwal.get(t.id_jadwal);
      if (n && !n.hadir) {
         if (t.wajib) return { nilai: null, alasan: `Tidak hadir: ${t.nama}` };
         continue;
      }
      if (!n || n.nilai === null) return { nilai: null, alasan: `Nilai belum diisi: ${t.nama}` };
      total += Math.round(n.nilai * 100) * Math.round(t.persentase * 100);
   }
   return { nilai: Math.round(total / 10_000) / 100, alasan: null };
};

/**
 * Usulan kelulusan satu jenis program: urut nilai akhir turun lalu kode pendaftar naik; tiap pendaftar diterima di
 * pilihan dengan urutan terkecil yang prodinya punya sisa kuota. Prodi yang tidak ada di `kuota` dilewati.
 */
export const usulanKelulusan = (pendaftar: PendaftarUsulan[], tahapan: TahapanBernilai[], kuota: Map<string, number>): Usulan[] => {
   if (tahapan.length === 0) {
      return pendaftar.map((p) => ({ id_pendaftar: p.id, nilai_akhir: null, peringkat: null, id_program_studi: null, alasan: TANPA_TAHAPAN }));
   }

   const dinilai = pendaftar.map((p) => ({ p, ...nilaiAkhir(tahapan, p.nilai) }));
   const ditolak: Usulan[] = dinilai
      .filter((d) => d.nilai === null)
      .map((d) => ({ id_pendaftar: d.p.id, nilai_akhir: null, peringkat: null, id_program_studi: null, alasan: d.alasan }));

   const sisa = new Map(kuota);
   const diperingkat = dinilai
      .filter((d): d is typeof d & { nilai: number } => d.nilai !== null)
      .sort((a, b) => b.nilai - a.nilai || a.p.kode.localeCompare(b.p.kode, undefined, { numeric: true }))
      .map((d, i): Usulan => {
         const pilihan = [...d.p.pilihan].sort((a, b) => a.pilihan_ke - b.pilihan_ke).find((x) => (sisa.get(x.id_program_studi) ?? 0) > 0);
         if (pilihan) sisa.set(pilihan.id_program_studi, (sisa.get(pilihan.id_program_studi) ?? 0) - 1);
         return {
            id_pendaftar: d.p.id,
            nilai_akhir: d.nilai,
            peringkat: i + 1,
            id_program_studi: pilihan?.id_program_studi ?? null,
            alasan: pilihan ? null : KUOTA_PENUH,
         };
      });

   return [...diperingkat, ...ditolak];
};

/** Nama prodi yang kuotanya belum diisi; usulan dan penetapan ditolak selama daftar ini tidak kosong. */
export const prodiTanpaKuota = (prodi: { id_program_studi: string; nama: string; kuota: number | null }[]) =>
   prodi.filter((p) => p.kuota === null).map((p) => p.nama);

/** Status tiap pilihan pendaftar: satu pilihan DITERIMA (bila ada), sisanya DITOLAK. */
export const keputusanKePilihan = (pilihan: { id: string; id_program_studi: string }[], id_program_studi_diterima: string | null) =>
   pilihan.map((p) => ({ id: p.id, status_lulus: p.id_program_studi === id_program_studi_diterima ? ("DITERIMA" as const) : ("DITOLAK" as const) }));

type Pengumuman = { tanggal_pengumuman: string | null; ditetapkan_pada: Date | string | null; hari: string };

const sudahHariPengumuman = (a: Pengumuman) => a.ditetapkan_pada !== null && a.tanggal_pengumuman !== null && a.hari >= a.tanggal_pengumuman;

/** Nilai dan penetapan terkunci mulai hari pengumuman (hasil sudah terlihat pendaftar hari itu). */
export const kunciKelulusan = (a: Pengumuman): boolean => sudahHariPengumuman(a);

/** Hasil kelulusan boleh ditampilkan ke pendaftar hanya bila sudah ditetapkan dan hari pengumuman sudah tiba. */
export const statusPengumuman = (a: Pengumuman): "BELUM" | "DIUMUMKAN" => (sudahHariPengumuman(a) ? "DIUMUMKAN" : "BELUM");

/** Halaman rekomendasi prodi; ikut dihapus juga saat kuota, tahapan, atau verifikasi berkas berubah. */
export const POLA_CACHE_REKOMENDASI = "GET:/kelulusan/rekomendasi-prodi*";

/** Pola cache redis semua tampilan admin yang menampilkan nilai atau kelulusan. */
export const POLA_CACHE_KELULUSAN = ["GET:/pengaturan/jadwal-seleksi*", "GET:/pengaturan/periode-pendaftaran*", "GET:/pendaftar*", "GET:/kelulusan/generate-mahasiswa*", "GET:/seleksi/nilai-seleksi*", "GET:/seleksi/pengisian-nilai*", POLA_CACHE_REKOMENDASI, POLA_CACHE_REGISTRASI_ULANG] as const;

/**
 * Tanggal pengumuman tidak boleh diganti atau dikosongkan setelah hasil yang sudah ditetapkan diumumkan; kalau boleh,
 * hasil yang sudah dilihat pendaftar hilang lagi dan kunci nilai terbuka.
 */
export const bolehUbahTanggalPengumuman = (a: { lama: string | null; baru: string | null; ditetapkan: boolean; hari: string }): boolean =>
   !(a.ditetapkan && a.lama !== null && a.hari >= a.lama && a.baru !== a.lama);

/** Peserta layak yang belum punya status tersimpan padahal kelulusan sudah ditetapkan (mis. terverifikasi sesudahnya). */
export const pesertaTanpaPenetapan = (peserta: { id: string; pilihan: { status_lulus: "DITERIMA" | "DITOLAK" | null }[] }[], ditetapkan: boolean): string[] =>
   ditetapkan ? peserta.filter((p) => !p.pilihan.some((x) => x.status_lulus !== null)).map((p) => p.id) : [];

/** Pendaftar yang keputusannya menerima di prodi yang tidak dibuka (tidak punya baris prodi pendaftaran) pada jenis program. */
export const keputusanProdiTidakDibuka = (keputusan: { id_pendaftar: string; id_program_studi: string | null }[], dibuka: string[]): string[] => {
   const set = new Set(dibuka);
   return keputusan.filter((k) => k.id_program_studi !== null && !set.has(k.id_program_studi)).map((k) => k.id_pendaftar);
};

type Waktu = Date | string | null;

/** Jumlah pendaftar yang nilainya dibuat atau diubah sesudah penetapan terakhir; penetapan perlu diulang. */
export const pendaftarNilaiBerubah = (pendaftar: { id: string; nilai: { create_at: Waktu; update_at: Waktu }[] }[], ditetapkan_pada: Waktu): number => {
   if (!ditetapkan_pada) return 0;
   const batas = new Date(ditetapkan_pada).getTime();
   const sesudah = (w: Waktu) => w !== null && new Date(w).getTime() > batas;
   return pendaftar.filter((p) => p.nilai.some((n) => sesudah(n.update_at) || sesudah(n.create_at))).length;
};

/** Total bobot tahapan dibulatkan dua desimal agar perbandingan dengan 100 tidak terganggu galat float. */
export const totalBobot = (persentase: number[]): number => Math.round(persentase.reduce((s, x) => s + Math.round(x * 100), 0)) / 100;

/** Bobot hanya boleh dua desimal; lebih dari itu terpotong saat nilai akhir dihitung. */
export const persentaseLebihDuaDesimal = (n: number): boolean => Math.abs(n * 100 - Math.round(n * 100)) > 1e-6;
