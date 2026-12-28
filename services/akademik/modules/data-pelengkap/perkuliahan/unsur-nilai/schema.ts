export const schemaBody = {
   type: "object",
   required: ["kode", "nama", "nama_singkat"],
   additionalProperties: false,
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      nama_singkat: { type: "string", minLength: 1 },
      id_metode_evaluasi: { type: ["integer", "null"] },
      id_kelompok_unsur_nilai: { type: ["string", "null"], format: "uuid" },
   },
};
