type IyaTidak = "IYA" | "TIDAK";

type Tahap = {
   urutan: number;
   syarat_tugas_akhir: { id: string; upload_berkas?: IyaTidak; referensi_tugas_akhir: { nama: string } }[];
};

type Lampiran = { id_syarat_tugas_akhir: string; is_valid?: IyaTidak };

export type StatusPeriksa = "SETUJU" | "TOLAK" | "MENUNGGU";

/** TIDAK dengan catatan berarti ditolak, TIDAK tanpa catatan berarti belum diperiksa. */
export const statusPeriksa = (nilai?: IyaTidak | null, catatan?: string | null): StatusPeriksa => {
   if (nilai === "IYA") return "SETUJU";

   return catatan ? "TOLAK" : "MENUNGGU";
};

export type KeputusanDilihat = { nilai: IyaTidak | null; catatan: string | null };

/** Dikirim bersama keputusan baru agar server menolak bila pemeriksa lain sudah mengubahnya. */
export const keputusanDilihat = (nilai?: IyaTidak | null, catatan?: string | null): KeputusanDilihat => ({
   nilai: nilai ?? null,
   catatan: catatan ?? null,
});

export type BimbinganDilihat = KeputusanDilihat & { diperbarui: string | null };

type Bimbingan = { disetujui?: IyaTidak | null; catatan?: string | null; update_at?: Date | string | null };

/** Waktu perubahan ikut dikirim karena mahasiswa bisa mengubah isi catatan tanpa mengubah statusnya. */
export const bimbinganDilihat = ({ disetujui, catatan, update_at }: Bimbingan): BimbinganDilihat => ({
   ...keputusanDilihat(disetujui, catatan),
   diperbarui: update_at ? new Date(update_at).toISOString() : null,
});

/** Nama syarat unggahan yang belum valid dari tahap pertama sampai tahap dengan urutan tersebut. */
export const syaratBelumValid = (tahap: Tahap[], lampiran: Lampiran[], sampaiUrutan: number): string[] => {
   const valid = new Set(lampiran.filter((item) => item.is_valid === "IYA").map((item) => item.id_syarat_tugas_akhir));

   return tahap
      .filter((item) => Number(item.urutan) <= sampaiUrutan)
      .flatMap((item) => item.syarat_tugas_akhir)
      .filter((item) => item.upload_berkas === "IYA" && !valid.has(item.id))
      .map((item) => item.referensi_tugas_akhir.nama);
};
