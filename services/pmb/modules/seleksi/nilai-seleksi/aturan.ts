import { Prisma } from "../../../../../generated/prisma/client";
import { nilaiAkhir } from "../../kelulusan/aturan";

export const STATUS_NILAI = ["LENGKAP", "BELUM_LENGKAP", "TIDAK_HADIR", "TANPA_TAHAPAN"] as const;
export type StatusNilai = (typeof STATUS_NILAI)[number];

export const LABEL_STATUS_NILAI: Record<StatusNilai, string> = {
   LENGKAP: "Lengkap",
   BELUM_LENGKAP: "Belum lengkap",
   TIDAK_HADIR: "Tidak hadir tahapan wajib",
   TANPA_TAHAPAN: "Tanpa tahapan bernilai",
};

/** Tahapan (jadwal) satu jenis program, bentuk `getTahapanRepository`. */
export type TahapanJadwal = { id_jadwal: string; nama: string; bernilai: boolean; persentase: number; wajib: boolean };
export type BarisNilai = { id_jadwal: string; hadir: boolean; nilai: number | null };
/** `hadir: null` = belum ada baris nilai untuk tahapan itu. */
export type RincianTahapan = { nama: string; bernilai: boolean; persentase: number; wajib: boolean; hadir: boolean | null; nilai: number | null };
export type HasilNilai = { tahapan: RincianTahapan[]; nilai_akhir: number | null; status: StatusNilai; alasan: string | null };

export type FilterNilai = { id_periode_pendaftaran?: string; id_jenis_program?: string; id_program_studi?: string; search?: string };
export type QueryNilai = { id_periode_pendaftaran?: string; id_jenis_program?: string; id_program_studi?: string; search?: string };
export type RingkasanNilai = { peserta: number; lengkap: number; belum_lengkap: number; tidak_hadir: number; tanpa_tahapan: number };

/** TTL cache daftar dan ringkasan (detik). Perubahan status verifikasi tidak menghapus cache ini. */
export const TTL_NILAI = 60;

/** Query string mengirim "" saat filter belum dipilih. */
export const filterDariQuery = (q: QueryNilai): FilterNilai => {
   const search = q.search?.trim();
   return {
      ...(q.id_periode_pendaftaran ? { id_periode_pendaftaran: q.id_periode_pendaftaran } : {}),
      ...(q.id_jenis_program ? { id_jenis_program: q.id_jenis_program } : {}),
      ...(q.id_program_studi ? { id_program_studi: q.id_program_studi } : {}),
      ...(search ? { search } : {}),
   };
};

/**
 * Kondisi SQL (alias `p` = pendaftar) untuk peserta layak yang lolos filter: aktif, final, jenis program periodenya punya
 * jadwal seleksi; prodi cocok di pilihan mana pun. Status TERVERIFIKASI ditambahkan pemanggil lewat `statusVerifikasiSql`.
 * Semua filter ada di SQL agar tidak ada daftar id peserta yang dikirim balik sebagai parameter.
 */
export const lingkupNilai = (f: FilterNilai): Prisma.Sql[] => {
   const cari = f.search ? `%${f.search.replace(/[\\%_]/g, "\\$&")}%` : null;
   return [
      Prisma.sql`p.aktif = 'IYA'`,
      Prisma.sql`p.finalisasi_data = 'IYA'`,
      Prisma.sql`p.id_jenis_program_periode_pendaftaran IN (SELECT id_jenis_program_periode_pendaftaran FROM jadwal_seleksi_pendaftaran)`,
      ...(f.id_periode_pendaftaran ? [Prisma.sql`p.id_periode_pendaftaran = ${f.id_periode_pendaftaran}::uuid`] : []),
      ...(f.id_jenis_program
         ? [Prisma.sql`p.id_jenis_program_periode_pendaftaran IN (SELECT id FROM jenis_program_periode_pendaftaran WHERE id_jenis_program = ${f.id_jenis_program}::uuid)`]
         : []),
      ...(f.id_program_studi
         ? [Prisma.sql`EXISTS (SELECT 1 FROM pilihan_prodi_pendaftar x WHERE x.id_pendaftar = p.id AND x.id_program_studi = ${f.id_program_studi}::uuid)`]
         : []),
      ...(cari ? [Prisma.sql`(p.nama_mahasiswa ILIKE ${cari} OR p.kode_pendaftar ILIKE ${cari} OR p.nik ILIKE ${cari})`] : []),
   ];
};

/** Bagi daftar menjadi potongan berukuran `n` (memuat baris per potongan agar parameter bind tetap kecil). */
export const potong = <T>(arr: T[], n: number): T[][] => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

const TANPA_TAHAPAN = "Tidak ada tahapan bernilai.";

/**
 * Nilai satu pendaftar terhadap tahapan jenis programnya. Tidak hadir di tahapan wajib didahulukan dari nilai kosong,
 * apa pun urutan tahapannya. Nilai akhir dihitung `nilaiAkhir` dengan input yang sama seperti detail pendaftar:
 * tanpa baris = hadir, tahapan kehadiran saja = nilai 0.
 */
export const hitungNilaiPendaftar = (tahapan: TahapanJadwal[], baris: BarisNilai[]): HasilNilai => {
   const byJadwal = new Map(baris.map((b) => [b.id_jadwal, b]));
   const rincian: RincianTahapan[] = tahapan.map((t) => {
      const b = byJadwal.get(t.id_jadwal);
      return { nama: t.nama, bernilai: t.bernilai, persentase: t.persentase, wajib: t.wajib, hadir: b ? b.hadir : null, nilai: b?.nilai ?? null };
   });

   if (!tahapan.some((t) => t.bernilai)) return { tahapan: rincian, nilai_akhir: null, status: "TANPA_TAHAPAN", alasan: TANPA_TAHAPAN };

   const absen = tahapan.find((t) => t.wajib && byJadwal.get(t.id_jadwal)?.hadir === false);
   if (absen) return { tahapan: rincian, nilai_akhir: null, status: "TIDAK_HADIR", alasan: `Tidak hadir: ${absen.nama}` };

   const hasil = nilaiAkhir(
      tahapan,
      tahapan.map((t) => {
         const b = byJadwal.get(t.id_jadwal);
         return { id_jadwal: t.id_jadwal, hadir: b ? b.hadir : true, nilai: t.bernilai ? (b?.nilai ?? null) : 0 };
      }),
   );
   return hasil.nilai === null
      ? { tahapan: rincian, nilai_akhir: null, status: "BELUM_LENGKAP", alasan: hasil.alasan }
      : { tahapan: rincian, nilai_akhir: hasil.nilai, status: "LENGKAP", alasan: null };
};

export const ringkasNilai = (status: StatusNilai[]): RingkasanNilai => ({
   peserta: status.length,
   lengkap: status.filter((s) => s === "LENGKAP").length,
   belum_lengkap: status.filter((s) => s === "BELUM_LENGKAP").length,
   tidak_hadir: status.filter((s) => s === "TIDAK_HADIR").length,
   tanpa_tahapan: status.filter((s) => s === "TANPA_TAHAPAN").length,
});

/** Gabungan nama tahapan semua baris (urut kemunculan, tanpa duplikat) untuk kolom ekspor. */
export const kolomTahapan = (baris: { tahapan: RincianTahapan[] }[]): string[] => [...new Set(baris.flatMap((b) => b.tahapan.map((t) => t.nama)))];

/** Isi sel ekspor satu tahapan. */
export const teksNilaiTahapan = (r: RincianTahapan): string | number => {
   if (r.hadir === false) return "Tidak hadir";
   if (!r.bernilai) return "Hadir";
   return r.nilai ?? "";
};
