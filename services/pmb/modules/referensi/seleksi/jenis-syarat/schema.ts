export const payloadJenisSyarat = {
   type: "object",
   required: ["kode", "nama"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_jenis_syarat = {
   type: "object",
   required: ["id_jenis_syarat"],
   properties: {
      id_jenis_syarat: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
