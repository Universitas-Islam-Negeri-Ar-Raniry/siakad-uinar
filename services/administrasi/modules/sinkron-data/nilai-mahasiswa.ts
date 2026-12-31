import type { IyaTidak } from "../../../types/iya_tidak";
import type { LulusMatkul } from "../../../types/lulus_matkul";

export type SevimaKhs = {
   id_kelas: number | string;
   kode_mata_kuliah: string;
   nama_kelas: string;
   sks: string;
   nilai_huruf: string | null;
   /** Bobot nilai huruf, misalnya 3.67. */
   nilai_angka: string | null;
   /** Nilai 0-100. */
   nilai_numerik: string | null;
   is_pakai: string;
   is_lulus: string;
   is_deleted: string;
};

export type SevimaPerwalianKhs = { nim: string; is_deleted: string; relation?: { khs?: SevimaKhs[] | null } | null };

export type Nilai = {
   nilai_huruf: string;
   nilai_angka: number | null;
   nilai_indeks: number;
   nilai_bobot: number;
   is_lulus: LulusMatkul;
   transkrip: IyaTidak;
};

/** Mata kuliah KRS di SIAKAD. `terkunci` berarti nilainya dibuat di SIAKAD sehingga tidak boleh ditimpa. */
export type NilaiTersimpan = { [K in keyof Nilai]: Nilai[K] | null } & { id: string; nim: string; id_sevima: string; terkunci: boolean };

export type PerubahanNilai = { id: string; nilai: Nilai };

/** Banyak mata kuliah KRS yang nilainya persis sama. */
export type KelompokNilai = { id: string[]; nilai: Nilai };

const angka = (nilai: string | null) => {
   const isi = String(nilai ?? "").trim();
   return isi === "" || !Number.isFinite(Number(isi)) ? null : Number(isi);
};

const bulatkan = (nilai: number) => Math.round(nilai * 100) / 100;

const petakanNilai = (item: SevimaKhs): Nilai | null => {
   const nilai_huruf = item.nilai_huruf?.trim();
   const nilai_indeks = angka(item.nilai_angka);
   if (item.is_deleted === "1" || !nilai_huruf || nilai_indeks === null) return null;

   return {
      nilai_huruf,
      nilai_angka: angka(item.nilai_numerik),
      nilai_indeks,
      nilai_bobot: bulatkan((angka(item.sks) ?? 0) * nilai_indeks),
      is_lulus: item.is_lulus === "1" ? "LULUS" : "TIDAK_LULUS",
      transkrip: item.is_pakai === "1" ? "IYA" : "TIDAK",
   };
};

const kunci = (nim: string, idKelas: number | string) => `${nim}:${idKelas}`;

/** Memilih nilai yang belum ada atau berbeda. Nilai yang masih kosong di Sevima tidak menghapus nilai di SIAKAD. */
export const bandingkanNilai = (data: SevimaPerwalianKhs[], tersimpan: NilaiTersimpan[]) => {
   const menurutKelas = new Map(tersimpan.map((item) => [kunci(item.nim, item.id_sevima), item]));
   const perubahan = new Map<string, PerubahanNilai>();
   const tidakDikenal = new Set<string>();

   for (const { nim, is_deleted, relation } of data) {
      if (is_deleted === "1") continue;

      for (const item of relation?.khs ?? []) {
         const nilai = petakanNilai(item);
         if (!nilai) continue;

         const lama = menurutKelas.get(kunci(nim.trim(), item.id_kelas));
         if (!lama) {
            tidakDikenal.add(`KRS kelas ${item.kode_mata_kuliah} ${item.nama_kelas} (${item.id_kelas})`);
            continue;
         }

         const berbeda = (Object.keys(nilai) as (keyof Nilai)[]).some((kolom) => nilai[kolom] !== lama[kolom]);
         if (berbeda && !lama.terkunci) perubahan.set(lama.id, { id: lama.id, nilai });
      }
   }

   return { perubahan: [...perubahan.values()], tidakDikenal: [...tidakDikenal] };
};

/** Membatasi lamanya satu perintah menahan baris. */
const MAKS_BARIS_PER_PERINTAH = 1000;

/** Menggabungkan nilai yang persis sama supaya cukup ditulis dengan satu perintah. */
export const kelompokkanNilai = (perubahan: PerubahanNilai[]): KelompokNilai[] => {
   const kelompok = new Map<string, KelompokNilai>();
   for (const { id, nilai } of perubahan) {
      const kunciNilai = JSON.stringify(nilai);
      const ada = kelompok.get(kunciNilai);
      if (ada) ada.id.push(id);
      else kelompok.set(kunciNilai, { id: [id], nilai });
   }

   return [...kelompok.values()].flatMap(({ id, nilai }) =>
      Array.from({ length: Math.ceil(id.length / MAKS_BARIS_PER_PERINTAH) }, (_, index) => ({
         id: id.slice(index * MAKS_BARIS_PER_PERINTAH, (index + 1) * MAKS_BARIS_PER_PERINTAH),
         nilai,
      })),
   );
};
