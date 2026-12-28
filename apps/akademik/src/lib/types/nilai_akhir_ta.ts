import type { JadwalUjianTa } from "./jadwal_ujian_ta";
import type { KomponenKomposisiNilaiTa } from "./komponen_komposisi_nilai_ta";
import type { TugasAkhir } from "./tugas_akhir";
import { createFormTransformer } from "../createFormTransformer";

export interface NilaiAkhirTa {
   id_tugas_akhir: number;
   id_jadwal_ujian_ta: number;
   id_komponen_komposisi_nilai_ta: string;
   rerata_nilai_dosen?: number;
   nilai_total?: number;
   nilai_akhir?: number;
   jadwal_ujian_ta: JadwalUjianTa;
   komponen_komposisi_nilai_ta: KomponenKomposisiNilaiTa;
   tugas_akhir: TugasAkhir;
}

export type NilaiAkhirTaPayload = Omit<
   NilaiAkhirTa,
   "jadwal_ujian_ta" | "komponen_komposisi_nilai_ta" | "tugas_akhir"
>;

export interface NilaiAkhirTaFormValues {
   id_tugas_akhir: string;
   id_jadwal_ujian_ta: string;
   id_komponen_komposisi_nilai_ta: string;
   rerata_nilai_dosen: string;
   nilai_total: string;
   nilai_akhir: string;
}

export const nilaiAkhirTaFormDefaults: NilaiAkhirTaFormValues = {
   id_tugas_akhir: "",
   id_jadwal_ujian_ta: "",
   id_komponen_komposisi_nilai_ta: "",
   rerata_nilai_dosen: "",
   nilai_total: "",
   nilai_akhir: "",
};

export const mapNilaiAkhirTaToFormValues = (value: Partial<NilaiAkhirTaPayload> | null | undefined): NilaiAkhirTaFormValues => ({
   id_tugas_akhir: String(value?.id_tugas_akhir ?? ""),
   id_jadwal_ujian_ta: String(value?.id_jadwal_ujian_ta ?? ""),
   id_komponen_komposisi_nilai_ta: String(value?.id_komponen_komposisi_nilai_ta ?? ""),
   rerata_nilai_dosen: String(value?.rerata_nilai_dosen ?? ""),
   nilai_total: String(value?.nilai_total ?? ""),
   nilai_akhir: String(value?.nilai_akhir ?? ""),
});

export const transformNilaiAkhirTa = createFormTransformer<NilaiAkhirTaPayload>({numeric: [
      "id_tugas_akhir",
      "id_jadwal_ujian_ta",
      "rerata_nilai_dosen",
      "nilai_total",
      "nilai_akhir"
   ]});
