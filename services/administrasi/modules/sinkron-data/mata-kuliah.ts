import type { ReferensiKurikulum } from "./kurikulum-prodi";

/** Satu baris endpoint `mata-kuliah` Sevima. Kode yang sama bisa muncul di beberapa tahun kurikulum. */
export type SevimaMataKuliah = {
   id_kurikulum: string;
   kode: string;
   nama: string;
   nama_en: string | null;
   kode_kelompok: string | null;
   id_program_studi: string;
   jenis: string | null;
   sks: string;
   sks_tatap_muka: string;
   sks_praktikum: string;
   sks_simulasi: string;
   is_deleted: string;
};

export type ReferensiMataKuliah = ReferensiKurikulum & { kelompok: Set<string>; jenis: Map<string, string> };

export type MataKuliahBaru = {
   kode: string;
   nama: string;
   nama_en: string | null;
   id_program_studi: string;
   id_tahun_kurikulum: string;
   id_kelompok_matakuliah: string | null;
   id_mapping_jenis_matakuliah: string | null;
   sks: number;
   sks_tatap_muka: number;
   sks_praktek: number;
   sks_simulasi: number;
};

const angka = (nilai: string) => Number(nilai) || 0;

/** Memetakan mata kuliah menurut kodenya. Yang prodi atau tahun kurikulumnya belum ada di SIAKAD dilewati dan disebut. */
export const petakanMataKuliah = (data: SevimaMataKuliah[], referensi: ReferensiMataKuliah) => {
   const mataKuliah = new Map<string, MataKuliahBaru>();
   const tidakDikenal = new Set<string>();

   for (const item of data) {
      const kode = item.kode.trim();
      if (item.is_deleted === "1" || !kode || mataKuliah.has(kode)) continue;

      const id_program_studi = referensi.prodi.get(item.id_program_studi);
      const id_tahun_kurikulum = referensi.tahun.get(Number(item.id_kurikulum));
      if (!id_program_studi) tidakDikenal.add(`prodi ${item.id_program_studi || "kosong"}`);
      if (!id_tahun_kurikulum) tidakDikenal.add(`tahun ${item.id_kurikulum || "kosong"}`);
      if (!id_program_studi || !id_tahun_kurikulum) continue;

      mataKuliah.set(kode, {
         kode,
         nama: item.nama.trim(),
         nama_en: item.nama_en?.trim() || null,
         id_program_studi,
         id_tahun_kurikulum,
         id_kelompok_matakuliah: item.kode_kelompok && referensi.kelompok.has(item.kode_kelompok) ? item.kode_kelompok : null,
         id_mapping_jenis_matakuliah: referensi.jenis.get(item.jenis ?? "") ?? null,
         sks: angka(item.sks),
         sks_tatap_muka: angka(item.sks_tatap_muka),
         sks_praktek: angka(item.sks_praktikum),
         sks_simulasi: angka(item.sks_simulasi),
      });
   }

   return { mataKuliah: [...mataKuliah.values()], tidakDikenal: [...tidakDikenal] };
};
