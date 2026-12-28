export const payloadKategoriKuesioner = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_kategori_kuesioner = {
   type: "object",
   required: ["id_kategori_kuesioner"],
   properties: {
      id_kategori_kuesioner: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};
