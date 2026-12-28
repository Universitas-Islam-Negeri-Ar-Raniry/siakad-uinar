import { Prisma } from "../../../../generated/prisma/client";

export type Verifikasi = "SUDAH" | "BELUM";
export type StatusAkun = "BELUM_BAYAR" | "BELUM_AKTIF";
export type FilterOds = {
   search?: string;
   id_periode_pendaftaran?: string;
   sudah_dihubungi?: "IYA" | "TIDAK";
   verifikasi?: Verifikasi;
   id_program_studi?: string[];
   status_akun?: StatusAkun;
   /** Tanggal daftar `YYYY-MM-DD`, rentang inklusif. */
   tanggal_dari?: string;
   tanggal_sampai?: string;
};

const KOLOM_CARI = ["nama_mahasiswa", "kode_pendaftar", "nik", "handphone", "email"] as const;

export const whereCari = (search?: string): Prisma.pendaftarWhereInput => {
   const kata = search?.trim();
   if (!kata) return {};
   return { OR: KOLOM_CARI.map((kolom) => ({ [kolom]: { contains: kata, mode: "insensitive" as const } })) };
};

export const whereLingkupOds = (f: FilterOds): Prisma.pendaftarWhereInput => ({
   periode_pendaftaran: { proses_seleksi: "ODS" },
   ...(f.id_periode_pendaftaran ? { id_periode_pendaftaran: f.id_periode_pendaftaran } : {}),
   ...whereCari(f.search),
});

const WHERE_AKUN: Record<StatusAkun, Prisma.pendaftarWhereInput> = {
   BELUM_BAYAR: { aktif: "IYA", status_bayar_formulir: "TIDAK" },
   BELUM_AKTIF: { aktif: "TIDAK" },
};

const whereTanggal = ({ tanggal_dari, tanggal_sampai }: FilterOds): Prisma.pendaftarWhereInput =>
   tanggal_dari || tanggal_sampai
      ? {
           tanggal_daftar: {
              ...(tanggal_dari ? { gte: new Date(tanggal_dari) } : {}),
              ...(tanggal_sampai ? { lte: new Date(tanggal_sampai) } : {}),
           },
        }
      : {};

/** Definisi peminat sama dengan dashboard: belum menjadi pendaftar (belum bayar formulir atau nonaktif). */
export const wherePeminat = (f: FilterOds): Prisma.pendaftarWhereInput => ({
   ...whereLingkupOds(f),
   NOT: { aktif: "IYA", status_bayar_formulir: "IYA" },
   ...(f.sudah_dihubungi ? { sudah_dihubungi: f.sudah_dihubungi } : {}),
   ...(f.id_program_studi?.length ? { pilihan_prodi_pendaftar: { some: { id_program_studi: { in: f.id_program_studi } } } } : {}),
   ...(f.status_akun ? WHERE_AKUN[f.status_akun] : {}),
   ...whereTanggal(f),
});

export const wherePendaftarOds = (f: FilterOds): Prisma.pendaftarWhereInput => ({
   ...whereLingkupOds(f),
   aktif: "IYA",
   status_bayar_formulir: "IYA",
});

/** Lingkup ODS untuk SQL mentah dengan alias tabel pendaftar `p`. */
export const SQL_LINGKUP_ODS = Prisma.sql`p.id_periode_pendaftaran IN (SELECT id FROM periode_pendaftaran WHERE proses_seleksi = 'ODS')`;

export const labelPeriode = (p: { periode: { nama: string }; jalur_pendaftaran: { nama: string } }) => `${p.jalur_pendaftaran.nama} — ${p.periode.nama}`;

/** Tahapan yang bisa diisi hadir/nilai: cermin `pakaiNilai` di modul nilai jadwal seleksi (selain itu ditolak 409). */
export const tahapanBisaDiisi = (t: { bernilai: boolean; wajib: boolean }) => t.bernilai || t.wajib;

export type StatusSeleksi = "BELUM_ADA_JADWAL" | "BELUM_DIISI" | "SEBAGIAN" | "LENGKAP";

/** Ringkasan keikutsertaan seleksi dari kehadiran per tahapan; `hadir = null` berarti belum diisi. */
export const statusSeleksi = (tahapan: { hadir: boolean | null }[]): StatusSeleksi => {
   if (tahapan.length === 0) return "BELUM_ADA_JADWAL";
   const terisi = tahapan.filter((t) => t.hadir !== null).length;
   if (terisi === 0) return "BELUM_DIISI";
   return terisi === tahapan.length ? "LENGKAP" : "SEBAGIAN";
};

export type TahapSeleksi = "PERLU_DIJADWALKAN" | "PERLU_DINILAI" | "PERLU_DILULUSKAN" | "MENUNGGU_PENGUMUMAN" | "TIDAK_LULUS" | "LULUS";

/**
 * Tahap satu peserta seleksi (berkas terverifikasi, belum daftar ulang). Peserta yang baru layak setelah penetapan
 * belum punya status kelulusan, sehingga tetap dihitung dari jadwal dan nilainya.
 */
export const tahapSeleksi = (p: {
   tahapan: { bernilai: boolean; hadir: boolean | null; nilai: number | null }[];
   status_lulus: ("DITERIMA" | "DITOLAK" | null)[];
   ditetapkan: boolean;
   diumumkan: boolean;
}): TahapSeleksi => {
   if (p.ditetapkan && p.status_lulus.some((s) => s !== null)) {
      if (!p.diumumkan) return "MENUNGGU_PENGUMUMAN";
      return p.status_lulus.includes("DITERIMA") ? "LULUS" : "TIDAK_LULUS";
   }
   if (p.tahapan.length === 0) return "PERLU_DIJADWALKAN";
   const lengkap = p.tahapan.every((t) => t.hadir === false || (t.hadir === true && (!t.bernilai || t.nilai !== null)));
   return lengkap ? "PERLU_DILULUSKAN" : "PERLU_DINILAI";
};

/** Sub-tab Pendaftar: SUDAH = berkas TERVERIFIKASI (`idTerverifikasi`), BELUM = status lainnya. */
export const whereVerifikasi = (verifikasi: Verifikasi | undefined, idTerverifikasi: string[]): Prisma.pendaftarWhereInput => {
   if (verifikasi === "SUDAH") return { id: { in: idTerverifikasi } };
   if (verifikasi === "BELUM") return { id: { notIn: idTerverifikasi } };
   return {};
};
