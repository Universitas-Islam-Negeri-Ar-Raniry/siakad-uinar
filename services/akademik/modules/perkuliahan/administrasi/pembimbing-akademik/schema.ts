export const id_periode = {
   type: "object",
   properties: {
      id_periode: { type: "integer", minimum: 1 },
   },
};

export const submitPembimbingAkademik = {
   type: "object",
   additionalProperties: false,
   required: ["nip", "nama", "id_periode"],
   properties: {
      id_periode: {
         type: "number",
         minimum: 1,
      },
      nip: {
         type: "string",
         minLength: 1,
      },
      nama: {
         type: "string",
         minLength: 1,
      },
      nomor_sk: {
         type: ["string", "null"],
      },
      tanggal_sk: {
         type: ["string", "null"],
         format: "date",
      },
      selectedIds: {
         type: "array",
         minItems: 1,
         items: {
            type: "string",
            pattern: "^[0-9]+$",
         },
         uniqueItems: true,
      },
   },
};
