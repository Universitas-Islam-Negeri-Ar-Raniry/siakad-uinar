import type { LulusMatkul } from "../../../../types/lulus_matkul";

export type PengambilanMatakuliah = {
   id_periode: number;
   periode: string;
   nilai_huruf: string | null;
   is_lulus: LulusMatkul | null;
   matakuliah: { id: string; kode: string; nama: string; sks: number | null };
};

export type MatakuliahMengulang = PengambilanMatakuliah["matakuliah"] & {
   /** LULUS bila salah satu pengambilan lulus; null bila belum ada nilai yang menentukan. */
   hasil: LulusMatkul | null;
   riwayat: Pick<PengambilanMatakuliah, "id_periode" | "periode" | "nilai_huruf">[];
};

/** Nilai kosong hasil sinkron tersimpan sebagai null, teks kosong, atau "-". */
const nilaiTerisi = (nilai: string | null) => {
   const bersih = nilai?.trim();

   return bersih && bersih !== "-" ? bersih : null;
};

const tentukanHasil = (pengambilan: PengambilanMatakuliah[]): LulusMatkul | null => {
   const dinilai = pengambilan.filter((item) => nilaiTerisi(item.nilai_huruf));

   if (dinilai.some((item) => item.is_lulus === "LULUS")) return "LULUS";

   return dinilai.some((item) => item.is_lulus === "TIDAK_LULUS") ? "TIDAK_LULUS" : null;
};

/** Mata kuliah yang diambil pada lebih dari satu periode, beserta nilai tiap pengambilannya. */
export const kelompokkanMengulang = (pengambilan: PengambilanMatakuliah[]): MatakuliahMengulang[] =>
   [...Map.groupBy(pengambilan, (item) => item.matakuliah.id).values()]
      .filter((items) => new Set(items.map((item) => item.id_periode)).size > 1)
      .map((items) => ({
         ...items[0].matakuliah,
         hasil: tentukanHasil(items),
         riwayat: items
            .map(({ id_periode, periode, nilai_huruf }) => ({ id_periode, periode, nilai_huruf: nilaiTerisi(nilai_huruf) }))
            .sort((a, b) => a.id_periode - b.id_periode),
      }))
      .sort((a, b) => a.nama.localeCompare(b.nama));
