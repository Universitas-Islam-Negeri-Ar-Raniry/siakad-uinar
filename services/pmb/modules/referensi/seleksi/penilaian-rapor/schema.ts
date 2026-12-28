export const payloadPenilaianRapor = {
   type: "object",
   required: ["kode", "nama", "id_jenis_penilaian_rapor"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      id_jenis_penilaian_rapor: { type: "string", format: "uuid" },
      id_mata_pelajaran_seleksi: { type: ["string", "null"], format: "uuid" },
      keterangan: { type: ["string", "null"] },
   },
   additionalProperties: false,
};

export const id_penilaian_rapor = {
   type: "object",
   required: ["id_penilaian_rapor"],
   properties: {
      id_penilaian_rapor: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
