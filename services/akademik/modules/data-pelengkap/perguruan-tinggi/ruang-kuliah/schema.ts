export const schemaBody = {
   type: "object",
   properties: {
      kode: {
         type: "string",
         minLength: 1,
      },
      nama: {
         type: "string",
         minLength: 1,
      },
      id_fakultas: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
      id_program_studi: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
      kapasitas: {
         type: "integer",
         minimum: 1,
      },
      keterangan: {
         type: "string",
         minLength: 1,
      },
   },
   required: ["kode", "nama", "kapasitas", "keterangan"],
};
