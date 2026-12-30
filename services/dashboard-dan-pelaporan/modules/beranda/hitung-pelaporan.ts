import { kodeProdi, namaProdi } from "./hitung-mahasiswa";

type DataPelaporan = {
   prodi: { id: string; nama: string; nama_singkat: string; id_prodi_feeder: string | null; tingkat_pend: { jenjang: string } }[];
   akm: { id_prodi: string; _count: { _all: number } }[];
};

/**
 * AKM Siakad dan AKM Feeder per prodi, diurutkan menurut kode. Prodi tanpa AKM di keduanya tidak dicantumkan.
 * `feeder` null berarti tidak diketahui: Feeder tidak bisa dihubungi, atau prodinya belum dipasangkan dengan Feeder.
 */
export function ringkasPelaporan({ prodi, akm }: DataPelaporan, akmFeeder: Map<string, number> | null) {
   const akmSiakad = new Map(akm.map((item) => [item.id_prodi, item._count._all]));

   const per_prodi = prodi
      .map((item) => ({
         id: item.id,
         kode: kodeProdi(item),
         nama: namaProdi(item),
         siakad: akmSiakad.get(item.id) ?? 0,
         feeder: akmFeeder?.get(item.id_prodi_feeder ?? "") ?? null,
      }))
      .filter(({ siakad, feeder }) => siakad > 0 || (feeder ?? 0) > 0)
      .sort((a, b) => a.kode.localeCompare(b.kode));

   return {
      ringkasan: {
         siakad: per_prodi.reduce((total, item) => total + item.siakad, 0),
         feeder: akmFeeder && per_prodi.reduce((total, item) => total + (item.feeder ?? 0), 0),
      },
      per_prodi,
   };
}
