import { penilaianRaporFormDefaults, type PenilaianRapor, type PenilaianRaporFormValues } from "@/lib/types/penilaian_rapor";

export const endpoint = "/referensi/seleksi/penilaian-rapor";

type AppDefaultValues = PenilaianRaporFormValues;

type Option = { id: string; nama: string };

/** Baris tabel/detail: relasi hanya membawa id dan nama. */
export type PenilaianRaporRow = Omit<PenilaianRapor, "jenis_penilaian_rapor" | "mata_pelajaran_seleksi"> & {
   jenis_penilaian_rapor: Option | null;
   mata_pelajaran_seleksi: Option | null;
};

export interface ContentOptions {
   jenis_penilaian_rapor?: Option[];
   mata_pelajaran_seleksi?: Option[];
}

export const defaultValues = {
   ...penilaianRaporFormDefaults,
} as AppDefaultValues;

/** Field opsional yang kosong dikirim sebagai null. */
export const transformPayload = (payload: AppDefaultValues) => {
   return {
      kode: payload.kode,
      nama: payload.nama,
      id_jenis_penilaian_rapor: payload.id_jenis_penilaian_rapor,
      id_mata_pelajaran_seleksi: payload.id_mata_pelajaran_seleksi || null,
      keterangan: payload.keterangan || null,
   };
};
