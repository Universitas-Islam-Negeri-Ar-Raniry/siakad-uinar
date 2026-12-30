import { kunciKurikulum, type KurikulumTujuan } from "./kurikulum-mahasiswa";
import type { SevimaKurikulum } from "./kurikulum-prodi";

export type SevimaMataKuliahKurikulum = SevimaKurikulum & {
   kode_mata_kuliah: string;
   semester: string;
   is_paket: string;
   wajib_pilihan: string;
};

export type ReferensiMataKuliahKurikulum = {
   prodi: Map<string, string>;
   kurikulum: Map<string, KurikulumTujuan>;
   id_nilai_min: string;
};

export type MataKuliahKurikulumBaru = {
   id_program_studi: string;
   id_matakuliah: string;
   id_kurikulum_prodi: string;
   semester: number;
   status: "WAJIB" | "PILIHAN";
   is_paket: "IYA" | "TIDAK";
   genap_ganjil: "genap" | "ganjil";
};

/** Memetakan mata kuliah dalam kurikulum prodi. `mataKuliah` berisi ID SIAKAD menurut kode mata kuliah. */
export const petakanMataKuliahKurikulum = (
   data: SevimaMataKuliahKurikulum[],
   mataKuliah: Map<string, string>,
   referensi: ReferensiMataKuliahKurikulum,
) => {
   const baru: MataKuliahKurikulumBaru[] = [];
   const tidakDikenal = new Set<string>();

   for (const item of data) {
      if (item.is_deleted === "1") continue;

      const kode = item.kode_mata_kuliah.trim();
      const id_program_studi = referensi.prodi.get(item.id_program_studi);
      const id_matakuliah = mataKuliah.get(kode);
      const kurikulum = id_program_studi && referensi.kurikulum.get(kunciKurikulum(id_program_studi, Number(item.id_kurikulum)));
      if (!id_program_studi) tidakDikenal.add(`prodi ${item.id_program_studi}`);
      else if (!kurikulum) tidakDikenal.add(`kurikulum ${item.id_kurikulum} prodi ${item.id_program_studi}`);
      if (!id_matakuliah) tidakDikenal.add(`mata kuliah ${kode}`);
      if (!id_program_studi || !kurikulum || !id_matakuliah) continue;

      const semester = Number(item.semester) || 0;
      baru.push({
         id_program_studi,
         id_matakuliah,
         id_kurikulum_prodi: kurikulum.id_kurikulum_prodi,
         semester,
         status: item.wajib_pilihan === "W" ? "WAJIB" : "PILIHAN",
         is_paket: item.is_paket === "1" ? "IYA" : "TIDAK",
         genap_ganjil: semester % 2 === 0 ? "genap" : "ganjil",
      });
   }

   return { baru, tidakDikenal: [...tidakDikenal] };
};
