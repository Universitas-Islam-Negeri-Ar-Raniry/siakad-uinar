/** Satu baris endpoint `mahasiswa` Sevima adalah satu mahasiswa. `id_kurikulum` berisi tahun, misalnya "2024". */
export type SevimaMahasiswa = {
   nim: string;
   id_kurikulum: string;
   is_deleted: string;
};

export type KurikulumTujuan = { id_kurikulum_prodi: string; id_tahun_kurikulum: string };

export type RiwayatKurikulum = {
   id: string;
   nim: string;
   id_prodi: string;
   kode_prodi: string;
   id_kurikulum_prodi: string | null;
   id_tahun_kurikulum: string | null;
};

/** Mahasiswa yang berpindah ke kurikulum yang sama, supaya cukup satu pembaruan. */
export type PerubahanKurikulum = KurikulumTujuan & { id_riwayat: string[] };

export const kunciKurikulum = (id_prodi: string, tahun: number) => `${id_prodi}:${tahun}`;

/** Tahun kurikulum menurut NIM. Baris yang dihapus atau tanpa kurikulum di Sevima diabaikan. */
export const ambilTahunKurikulum = (data: SevimaMahasiswa[]) => {
   const tahun = new Map<string, number>();

   for (const { nim, id_kurikulum, is_deleted } of data) {
      const nimBersih = String(nim ?? "").trim();
      const nilai = Number(id_kurikulum);
      if (is_deleted === "1" || !nimBersih || !nilai) continue;

      tahun.set(nimBersih, nilai);
   }

   return tahun;
};

/** Menentukan mahasiswa yang kurikulumnya kosong atau berbeda dari Sevima, dikelompokkan menurut kurikulum tujuan. */
export const petakanKurikulumMahasiswa = (
   tahunMenurutNim: Map<string, number>,
   riwayat: RiwayatKurikulum[],
   referensi: Map<string, KurikulumTujuan>,
) => {
   const perubahan = new Map<string, PerubahanKurikulum>();
   const tidakDikenal = new Set<string>();

   for (const item of riwayat) {
      const tahun = tahunMenurutNim.get(item.nim);
      if (!tahun) continue;

      const tujuan = referensi.get(kunciKurikulum(item.id_prodi, tahun));
      if (!tujuan) {
         tidakDikenal.add(`kurikulum ${tahun} prodi ${item.kode_prodi}`);
         continue;
      }
      if (item.id_kurikulum_prodi === tujuan.id_kurikulum_prodi && item.id_tahun_kurikulum === tujuan.id_tahun_kurikulum) continue;

      const kelompok = perubahan.get(tujuan.id_kurikulum_prodi) ?? { ...tujuan, id_riwayat: [] };
      kelompok.id_riwayat.push(item.id);
      perubahan.set(tujuan.id_kurikulum_prodi, kelompok);
   }

   return { perubahan: [...perubahan.values()], tidakDikenal: [...tidakDikenal] };
};
