export const ENDPOINT = "/perkuliahan/mata-kuliah";

/** Nama parameter sama dengan di API, dan dipakai juga di alamat halaman. */
export const defaultParams = {
   search: "",
   tahun_kurikulum: "",
   id_program_studi: "",
   id_kelompok_matakuliah: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   setSearch: (search: string) => void;
   handleSearch: () => void;
   setParams: (params: Partial<Params>) => void;
}
