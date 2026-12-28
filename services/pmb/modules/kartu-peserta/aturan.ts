import { alasanTolakPerbaikan, type StatusVerifikasi, type StatusVerifikasiPendaftar } from "../pendaftar/verifikasi-berkas";

/**
 * Bagi peserta (urut kode naik) ke ruang sesuai urutan array, sampai sisa kapasitas tiap ruang habis.
 * Peserta yang tidak muat dikembalikan di `belum_dapat_ruang`.
 */
export const bagiPeserta = (
   peserta: { id: string; kode: string }[],
   ruang: { id: string; sisa: number }[],
): { penempatan: { id_pendaftar: string; id_ruang_jadwal_seleksi: string }[]; belum_dapat_ruang: string[] } => {
   const urut = [...peserta].sort((a, b) => a.kode.localeCompare(b.kode));
   const penempatan: { id_pendaftar: string; id_ruang_jadwal_seleksi: string }[] = [];
   let i = 0;
   for (const r of ruang) {
      for (let n = 0; n < r.sisa && i < urut.length; n++, i++) {
         penempatan.push({ id_pendaftar: urut[i]!.id, id_ruang_jadwal_seleksi: r.id });
      }
   }
   return { penempatan, belum_dapat_ruang: urut.slice(i).map((p) => p.id) };
};

/** Alasan kartu peserta belum tersedia; `null` bila tersedia. */
export const alasanKartu = (a: { status: StatusVerifikasiPendaftar; jadwal: { punya_ruang: boolean }[] }): string | null => {
   if (a.status !== "TERVERIFIKASI") return "Berkas belum terverifikasi.";
   if (a.jadwal.length === 0) return "Jadwal seleksi belum ditetapkan.";
   if (a.jadwal.some((j) => !j.punya_ruang)) return "Ruang ujian belum ditetapkan.";
   return null;
};

/**
 * Alasan pendaftar tidak boleh mengunggah pas foto; `null` bila boleh.
 * Sebelum final ikut aturan ubah data (`terkunci`). Setelah final: foto belum ada selalu boleh
 * (termasuk pendaftar lama tanpa foto); foto TIDAK_VALID ikut batas perbaikan berkas.
 */
export const alasanTolakUnggahFoto = (a: {
   final: boolean;
   terkunci: string | null;
   status: StatusVerifikasi | null;
   batas: string | null;
   hari: string;
}): string | null => {
   if (!a.final) return a.terkunci;
   if (a.status === null) return null;
   if (a.status === "TIDAK_VALID") return alasanTolakPerbaikan({ wajib: "IYA", status: a.status, batas: a.batas, hari: a.hari });
   return "Foto tidak dalam status perlu perbaikan.";
};

/** Pola cache redis semua tampilan admin yang menampilkan ruang jadwal atau penempatan peserta. */
export const POLA_CACHE_RUANG = [
   "GET:/pengaturan/jadwal-seleksi*",
   "GET:/pengaturan/periode-pendaftaran*",
   "GET:/pengaturan/seleksi-pendaftaran*",
   "GET:/pendaftar*",
] as const;

/**
 * Perbaikan pendaftar final. Foto yang belum ada dipisah (`foto_perlu`) karena boleh diunggah tanpa batas perbaikan;
 * foto TIDAK_VALID ikut batas perbaikan berkas sehingga dihitung di `jumlah`.
 */
export const ringkasPerbaikan = (a: {
   final: boolean;
   berkas_tidak_valid: number;
   berkas_wajib: number;
   berkas_terisi: number;
   foto_ada: boolean;
   status_foto: StatusVerifikasi | null;
}): { jumlah: number; foto_perlu: boolean } => {
   if (!a.final) return { jumlah: 0, foto_perlu: false };
   const fotoTidakValid = a.foto_ada && a.status_foto === "TIDAK_VALID" ? 1 : 0;
   return { jumlah: a.berkas_tidak_valid + (a.berkas_wajib - a.berkas_terisi) + fotoTidakValid, foto_perlu: !a.foto_ada };
};

/** Untuk pendaftar: ruang jadwal diganti ruang tempat ia ditempatkan (null bila belum), bukan semua ruang jadwal. */
export const tahapanDenganRuangPendaftar = <T extends { jadwal: { id: string; ruang: string | null } | null }>(
   tahapan: T[],
   ruangPeserta: { id_jadwal: string; ruang: string | null }[],
): T[] => {
   const ruangByJadwal = new Map(ruangPeserta.map((r) => [r.id_jadwal, r.ruang]));
   return tahapan.map((t) => (t.jadwal ? { ...t, jadwal: { ...t.jadwal, ruang: ruangByJadwal.get(t.jadwal.id) ?? null } } : t));
};
