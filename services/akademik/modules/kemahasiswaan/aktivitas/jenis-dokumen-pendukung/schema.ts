export const id_jenis_dokumen_pendukung = {
   type: "object",
   required: ["id_jenis_dokumen_pendukung"],
   properties: {
      id_jenis_dokumen_pendukung: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadJenisDokumenPendukung = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
