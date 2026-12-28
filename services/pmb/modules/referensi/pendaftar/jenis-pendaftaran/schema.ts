export const payloadJenisPendaftaran = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_jenis_pendaftaran = {
   type: "object",
   required: ["id_jenis_pendaftaran"],
   properties: {
      id_jenis_pendaftaran: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};
