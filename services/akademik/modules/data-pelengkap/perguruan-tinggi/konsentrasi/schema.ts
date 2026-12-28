export const schemaBody = {
   type: "object",
   properties: {
      id_program_studi: {
         type: "string",
         format: "uuid",
      },
      kode: {
         type: "string",
         minLength: 1,
      },
      nama: {
         type: "string",
         minLength: 1,
      },
      nama_en: {
         type: "string",
      },
   },
   required: ["id_program_studi", "kode", "nama"],
};
