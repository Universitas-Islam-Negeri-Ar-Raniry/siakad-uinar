export const payloadMataPelajaranSeleksi = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
      min_lulus: { type: ["number", "null"], minimum: 0 },
   },
   additionalProperties: false,
};

export const id_mata_pelajaran_seleksi = {
   type: "object",
   required: ["id_mata_pelajaran_seleksi"],
   properties: {
      id_mata_pelajaran_seleksi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
