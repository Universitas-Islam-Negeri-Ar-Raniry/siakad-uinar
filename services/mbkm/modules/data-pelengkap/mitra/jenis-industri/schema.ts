export const id_jenis_industri = {
   type: "object",
   required: ["id_jenis_industri"],
   properties: {
      id_jenis_industri: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadJenisIndustri = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
