export const schemaBody = {
   type: "object",
   properties: {
      nama: { type: "string", minLength: 1 },
      id_jalur_masuk: { type: "integer", minimum: 1 },
      id_jenis_pendaftaran: { type: "integer", minimum: 1 },
      keterangan: { type: ["string", "null"] },
   },
   required: ["nama", "id_jalur_masuk", "id_jenis_pendaftaran"],
   additionalProperties: false,
};
