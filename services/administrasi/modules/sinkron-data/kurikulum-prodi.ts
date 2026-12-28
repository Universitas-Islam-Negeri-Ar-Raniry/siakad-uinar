/** Satu baris endpoint `kurikulum` Sevima adalah satu mata kuliah dalam kurikulum satu prodi. */
export type SevimaKurikulum = {
   id_program_studi: string;
   id_kurikulum: string;
   is_deleted: string;
};

/** ID SIAKAD menurut kode prodi dan tahun kurikulum. */
export type ReferensiKurikulum = { prodi: Map<string, string>; tahun: Map<number, string> };

export type KurikulumProdiBaru = { id_program_studi: string; id_tahun_kurikulum: string };

/** Meringkas baris mata kuliah menjadi pasangan prodi dan tahun kurikulum yang unik. */
export const ringkasKurikulumProdi = (data: SevimaKurikulum[], referensi: ReferensiKurikulum) => {
   const kurikulum = new Map<string, KurikulumProdiBaru>();
   const tidakDikenal = new Set<string>();

   for (const { id_program_studi, id_kurikulum, is_deleted } of data) {
      if (is_deleted === "1") continue;

      const idProdi = referensi.prodi.get(id_program_studi);
      const idTahun = referensi.tahun.get(Number(id_kurikulum));
      if (!idProdi) tidakDikenal.add(`prodi ${id_program_studi}`);
      if (!idTahun) tidakDikenal.add(`tahun ${id_kurikulum}`);
      if (!idProdi || !idTahun) continue;

      kurikulum.set(`${idProdi}:${idTahun}`, { id_program_studi: idProdi, id_tahun_kurikulum: idTahun });
   }

   return { kurikulum: [...kurikulum.values()], tidakDikenal: [...tidakDikenal] };
};
