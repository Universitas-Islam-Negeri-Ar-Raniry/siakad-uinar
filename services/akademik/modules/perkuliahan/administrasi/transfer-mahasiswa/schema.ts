export const keyword = {
   type: "object",
   required: ["keyword"],
   properties: {
      keyword: { type: "string", minLength: 1 },
   },
};

export const payloadTransferMahasiswa = {
   type: "object",
   required: ["id_riwayat_pendidikan", "nim_baru", "id_prodi_tujuan"],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      nim_baru: { type: "number", minimum: 1 },
      id_prodi_tujuan: { type: "string", format: "uuid" },
      tanggal_keluar: { type: "string", format: "date" },
      keterangan: { type: ["string", "null"] },
   },
};

export const id_riwayat_pendidikan = {
   type: "object",
   required: ["id_riwayat_pendidikan"],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
   },
};

export const id_program_studi = {
   type: "object",
   required: ["id_program_studi"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
   },
};

export const id_tahun_kurikulum = {
   type: "object",
   required: ["id_tahun_kurikulum"],
   properties: {
      id_tahun_kurikulum: { type: "string", format: "uuid" },
   },
};

export const payloadSubmitMatakuliahKonversi = {
   type: "object",
   required: ["id_program_studi", "id_tahun_kurikulum", "matakuliah_konversi"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      matakuliah_konversi: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: [
               "id_matakuliah_kurikulum",
               "id_riwayat_pendidikan",
               "id_skala_nilai",
               "kode_mk_asal",
               "nama_mk_asal",
               "nilai_huruf_asal",
               "sks_mk_asal",
               "transkrip",
            ],
            properties: {
               id_matakuliah_kurikulum: { type: "string", format: "uuid" },
               id_riwayat_pendidikan: { type: "string", format: "uuid" },
               id_skala_nilai: { type: "string", format: "uuid" },
               kode_mk_asal: { type: "string", minLength: 1 },
               nilai_huruf_asal: { type: "string", minLength: 1 },
               sks_mk_asal: { type: "number", minimum: 1 },
               transkrip: { type: "string", enum: ["IYA", "TIDAK"] },
               nama_mk_asal: { type: "string", minLength: 1 },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_matakuliah_konversi = {
   type: "object",
   required: ["id_matakuliah_konversi"],
   properties: {
      id_matakuliah_konversi: { type: "string", format: "uuid" },
   },
};
