import type { KomponenKomposisiNilaiTa } from "@/lib/types/komponen_komposisi_nilai_ta";

// Nilai berbobot: nilai x bobot(%) / 100
export const hitungNilaiBobot = (nilai: number | string | undefined, bobot: number | string | undefined): number =>
   ((Number(nilai) || 0) * (Number(bobot) || 0)) / 100;

export interface UnsurNilai {
   persentase?: string | number;
   dosen_penilai: Array<{ nilai_dosen: { nilai?: string | number } }>;
}

export interface NilaiKomponenValues {
   pembimbing: UnsurNilai[];
   penguji: UnsurNilai[];
}

export const hitungNilaiKomponen = (
   komponen: Pick<KomponenKomposisiNilaiTa, "jenis" | "persentase">,
   nilai: NilaiKomponenValues,
) => {
   const jenis = komponen.jenis === "PEMBIMBING" ? "pembimbing" : "penguji";
   const unsur = nilai[jenis] ?? [];

   // Rerata = rata-rata nilai berbobot seluruh dosen pada jenis ini.
   const rerata =
      unsur.reduce((total, item) => {
         const totalNilaiDosen = item.dosen_penilai.reduce((sum, acc) => sum + (Number(acc.nilai_dosen.nilai) || 0), 0);

         return total + hitungNilaiBobot(totalNilaiDosen, item.persentase);
      }, 0) / (unsur[0]?.dosen_penilai.length || 1);

   return { rerata, nilai_total: hitungNilaiBobot(rerata, komponen.persentase) };
};

export const hitungNilaiAkhir = (
   komponen: Array<Pick<KomponenKomposisiNilaiTa, "jenis" | "persentase">>,
   nilai: NilaiKomponenValues,
): number => komponen.reduce((total, item) => total + hitungNilaiKomponen(item, nilai).nilai_total, 0);
