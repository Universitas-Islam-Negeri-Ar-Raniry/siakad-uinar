export const payloadGelombang = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_gelombang = {
   type: "object",
   required: ["id_gelombang"],
   properties: {
      id_gelombang: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
