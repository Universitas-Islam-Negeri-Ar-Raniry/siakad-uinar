export const schemaBody = {
   type: "object",
   properties: {
      tahun: {
         type: "integer",
         minimum: 1,
      },
      tanggal_awal: {
         type: "string",
         format: "date",
         minLength: 1,
      },
      tanggal_akhir: {
         type: "string",
         format: "date",
         minLength: 1,
      },
      id_periode: {
         type: "integer",
         minimum: 1,
      },
      keterangan: {
         type: "string",
         minLength: 1,
      },
   },
   required: ["tahun", "tanggal_awal", "tanggal_akhir", "id_periode", "keterangan"],
   additionalProperties: false,
};
