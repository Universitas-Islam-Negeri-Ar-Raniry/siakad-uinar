export const PESAN_KLAIM_GAGAL = "Data tidak ditemukan. Periksa kembali isian Anda atau hubungi panitia PMB.";

/** Normalisasi nama ibu: huruf besar, tanpa tanda baca, spasi beruntun jadi satu. */
export const normalNamaIbu = (s: string): string => {
   return s.replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim().toUpperCase();
};

/** Nomor ujian ternormalisasi: dipangkas, dan bila hanya angka, nol di depan dibuang ("0" tetap "0"). */
export const normalNomorUjian = (s: string): string => {
   const t = s.trim();
   return /^\d+$/.test(t) ? t.replace(/^0+(?=\d)/, "") : t;
};

/** Cocokkan isian klaim dengan baris impor: nomor ujian, tanggal lahir (`YYYY-MM-DD`), dan nama ibu ternormalisasi. */
export const cocokKlaim = (
   baris: { nomor_ujian: string; tanggal_lahir: string; nama_ibu_normal: string },
   input: { nomor_ujian: string; tanggal_lahir: string; nama_ibu: string },
): boolean => {
   return (
      normalNomorUjian(input.nomor_ujian) === normalNomorUjian(baris.nomor_ujian) &&
      input.tanggal_lahir === baris.tanggal_lahir &&
      normalNamaIbu(input.nama_ibu) === baris.nama_ibu_normal
   );
};

export type PutusanBaris = "BEBAS" | "DIKLAIM_AKUN_INI" | "DIKLAIM_AKUN_LAIN";

/** Status baris impor terhadap akun yang mengklaim: bebas, sudah diklaim akun ini (409), atau akun lain (404). */
export const putusanBarisKlaim = (
   baris: { id_pendaftar: string | null },
   pemilik: { id_auth_user: string | null } | null,
   id_akun: string,
): PutusanBaris => {
   if (!baris.id_pendaftar) return "BEBAS";
   return pemilik?.id_auth_user === id_akun ? "DIKLAIM_AKUN_INI" : "DIKLAIM_AKUN_LAIN";
};

export type PutusanKlaim = { aksi: "LANJUT" } | { aksi: "SUDAH_DIKLAIM"; id: string } | { aksi: "TIDAK_DITEMUKAN" };

/**
 * Putusan sebelum klaim. Hanya klaim milik akun sendiri yang dibedakan (409); baris milik akun lain dan akun yang
 * sudah punya pendaftaran di periode itu sama-sama tidak ditemukan, agar tebakan tidak membocorkan baris nyata.
 */
export const putusanKlaim = (p: {
   baris: { id_pendaftar: string | null };
   pemilik: { id_auth_user: string | null } | null;
   id_akun: string;
   pendaftaran_akun_di_periode: { id: string } | null;
}): PutusanKlaim => {
   const putusan = putusanBarisKlaim(p.baris, p.pemilik, p.id_akun);
   if (putusan === "DIKLAIM_AKUN_LAIN") return { aksi: "TIDAK_DITEMUKAN" };
   if (putusan === "DIKLAIM_AKUN_INI" && p.baris.id_pendaftar) return { aksi: "SUDAH_DIKLAIM", id: p.baris.id_pendaftar };
   if (p.pendaftaran_akun_di_periode) return { aksi: "TIDAK_DITEMUKAN" };
   return { aksi: "LANJUT" };
};

export const PESAN_KHUSUS_KLAIM_TANPA_SELEKSI = "Periode khusus klaim tidak memakai seleksi.";

/** Alasan menolak operasi seleksi (jadwal, kelulusan) pada periode; `null` bila boleh. */
export const alasanTolakSeleksi = (periode: { khusus_klaim: string | null | undefined }): string | null => {
   return periode.khusus_klaim === "IYA" ? PESAN_KHUSUS_KLAIM_TANPA_SELEKSI : null;
};

/** Alasan menolak perubahan `khusus_klaim` periode; `null` bila boleh (tidak dikirim, tidak berubah, atau belum ada pendaftar). */
export const alasanTolakUbahKhususKlaim = (p: { lama: string; baru: string | undefined; jumlahPendaftar: number; jumlahPesertaNasional: number }): string | null => {
   if (p.baru === undefined || p.baru === p.lama) return null;
   if (p.jumlahPendaftar > 0) return "Status khusus klaim tidak bisa diubah karena periode sudah memiliki pendaftar.";
   if (p.jumlahPesertaNasional > 0) return "Status khusus klaim tidak bisa diubah karena periode sudah memiliki data peserta lulus nasional.";
   return null;
};
