export const id_jenis_mitra = {
   type: "object",
   required: ["id_jenis_mitra"],
   properties: {
      id_jenis_mitra: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadJenisMitra = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
