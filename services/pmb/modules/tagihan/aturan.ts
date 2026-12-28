import { DateHelper } from "../../helpers/date";

export type StatusTagihan = "BELUM" | "LUNAS" | "KEDALUWARSA";

export const PESAN_BELUM_BAYAR = "Selesaikan pembayaran formulir terlebih dahulu.";
const PESAN_TOLAK_BATAL_LUNAS = "Lunas tidak bisa dibatalkan karena pendaftar sudah finalisasi.";

/** Periode berbayar dengan tarif formulir di atas nol untuk jenis program itu. */
export const perluBayarFormulir = (p: { berbayar: "IYA" | "TIDAK" | null; nominal: number | null }): boolean => {
   return p.berbayar === "IYA" && p.nominal !== null && p.nominal > 0;
};

/** `lunas_pada` terisi berarti LUNAS; jika belum, bandingkan `hari` dengan `batas_bayar` (`YYYY-MM-DD`, inklusif). */
export const statusTagihan = (t: { lunas_pada: Date | string | null; batas_bayar: string }, hari: string): StatusTagihan => {
   if (t.lunas_pada) return "LUNAS";
   return hari > t.batas_bayar ? "KEDALUWARSA" : "BELUM";
};

export type AksiPortal = "biodata" | "foto" | "berkas" | "keluarga" | "pendidikan" | "pilihan" | "finalisasi";

const AKSI_BEBAS_BAYAR: readonly AksiPortal[] = ["biodata", "foto"];

/** Biodata dan foto terbuka sebelum bayar; langkah lain menunggu formulir lunas. */
export const butuhLunas = (aksi: AksiPortal): boolean => !AKSI_BEBAS_BAYAR.includes(aksi);

export const PESAN_PILIHAN_NASIONAL_TERKUNCI = "Pilihan program studi jalur nasional tidak dapat diubah.";

/** Peserta jalur nasional (periode khusus klaim) tidak boleh mengubah pilihan program studi; prodi DITERIMA berasal dari klaim. */
export const alasanTolakAksiJalur = (aksi: AksiPortal, khusus_klaim: string | null | undefined): string | null => {
   return aksi === "pilihan" && khusus_klaim === "IYA" ? PESAN_PILIHAN_NASIONAL_TERKUNCI : null;
};

/** Jumlah pilihan kurang dari yang diwajibkan; periode khusus klaim selalu punya satu pilihan DITERIMA sehingga tidak diperiksa. */
export const pilihanKurang = (p: { jumlah: number; wajib: number; khusus_klaim: string | null | undefined }): boolean => {
   return p.khusus_klaim !== "IYA" && p.jumlah < p.wajib;
};

export const alasanBelumBayar = (a: { status_bayar_formulir: "IYA" | "TIDAK" }): string | null => {
   return a.status_bayar_formulir === "IYA" ? null : PESAN_BELUM_BAYAR;
};

export const alasanTolakBatalLunas = (a: { finalisasi_data: "IYA" | "TIDAK" }): string | null => {
   return a.finalisasi_data === "IYA" ? PESAN_TOLAK_BATAL_LUNAS : null;
};

/** Status bayar formulir awal pendaftar; periode berbayar menghasilkan data tagihan dengan batas bayar = akhir tarif. */
export const dataBayarFormulir = (p: {
   berbayar: "IYA" | "TIDAK" | null;
   nominal: number | null;
   tanggal_akhir: string | null;
}): { status_bayar_formulir: "IYA" } | { status_bayar_formulir: "TIDAK"; tagihan: { nominal: number; batas_bayar: string } } => {
   if (!perluBayarFormulir(p) || p.nominal === null || p.tanggal_akhir === null) return { status_bayar_formulir: "IYA" };
   return { status_bayar_formulir: "TIDAK", tagihan: { nominal: p.nominal, batas_bayar: p.tanggal_akhir } };
};

/** Bentuk tagihan formulir untuk klien (portal dan admin); `null` bila belum ada tagihan. */
export const tagihanUntukKlien = (
   row: { nominal: unknown; batas_bayar: Date | string; nomor_tagihan: string | null; lunas_pada: Date | string | null } | null,
   hari: string,
): { nominal: number; batas_bayar: string; nomor_tagihan: string | null; status: StatusTagihan } | null => {
   if (!row) return null;
   const batas_bayar = DateHelper.toISODate(row.batas_bayar) ?? "";
   return {
      nominal: Number(row.nominal),
      batas_bayar,
      nomor_tagihan: row.nomor_tagihan,
      status: statusTagihan({ lunas_pada: row.lunas_pada, batas_bayar }, hari),
   };
};
