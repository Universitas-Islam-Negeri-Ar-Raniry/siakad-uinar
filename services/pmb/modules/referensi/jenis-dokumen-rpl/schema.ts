export const payloadJenisDokumenRpl = {
   type: "object",
   required: ["kode", "nama"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_jenis_dokumen_rpl = {
   type: "object",
   required: ["id_jenis_dokumen_rpl"],
   properties: {
      id_jenis_dokumen_rpl: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
