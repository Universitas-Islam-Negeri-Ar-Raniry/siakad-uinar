export const defaultParams = {
   search: "",
   id_periode_pendaftaran: "",
   id_jenis_program: "",
   // Lingkup dari beranda: periode akademik, gelombang, jalur pendaftaran.
   id_periode: "",
   id_gelombang: "",
   id_jalur_pendaftaran: "",
   aktif: "",
   finalisasi_data: "",
   status_bayar_formulir: "",
   status_verifikasi_berkas: "",
};

export type Params = typeof defaultParams;

/** Filter awal daftar pendaftar dari query string (tautan dashboard); hanya key `defaultParams` yang dipakai. */
export const paramsDariUrl = (search: string): Params => {
   const query = new URLSearchParams(search);
   return Object.fromEntries(Object.keys(defaultParams).map((key) => [key, query.get(key) ?? ""])) as Params;
};
