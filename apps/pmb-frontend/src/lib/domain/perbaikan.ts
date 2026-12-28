import { formatTanggal } from "./format";

/** Tanggal lokal `YYYY-MM-DD`, sebanding dengan tanggal dari API sebagai string. */
export function hariIniISO(today: Date = new Date()): string {
   const dua = (n: number) => String(n).padStart(2, "0");
   return `${today.getFullYear()}-${dua(today.getMonth() + 1)}-${dua(today.getDate())}`;
}

/**
 * Pesan untuk pendaftar final yang masih punya berkas tidak valid atau berkas wajib yang belum ada.
 * `null` bila tidak ada yang perlu diperbaiki. Batas berlaku sampai akhir hari batas.
 */
export function pesanPerbaikan(jumlah: number, batas: string | null, hari: string = hariIniISO()): string | null {
   if (jumlah <= 0) return null;
   if (!batas) return `${jumlah} berkas perlu diperbaiki. Hubungi panitia PMB untuk jadwal perbaikan.`;
   if (hari > batas) return "Batas perbaikan berkas sudah lewat. Hubungi panitia PMB.";
   return `${jumlah} berkas perlu diperbaiki sebelum ${formatTanggal(batas)}.`;
}

/** Pendaftar final yang belum punya pas foto boleh mengunggah kapan saja (tanpa batas perbaikan). */
export function pesanFotoBelumAda(perlu: boolean): string | null {
   return perlu ? "Pas foto belum diunggah. Unggah pas foto di tab Biodata agar berkas dapat diverifikasi." : null;
}

/** Biodata tersimpan tetapi tab berkas masih terkunci sampai pas foto diunggah: beri tahu alasannya. */
export function pesanSesudahSimpanBiodata(fotoAda: boolean): string | null {
   return fotoAda ? null : "Biodata tersimpan. Unggah pas foto di bawah untuk lanjut ke berkas administrasi.";
}
