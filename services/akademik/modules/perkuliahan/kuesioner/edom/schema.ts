export const id_kategori_edom = {
   type: "object",
   required: ["id_kategori_edom"],
   properties: {
      id_kategori_edom: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const payloadKategoriEDOM = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
