export const schemaBodyMetodeEvaluasi = {
   type: "object",
   required: ["id_jenis_evaluasi", "nama"],
   properties: {
      id_jenis_evaluasi: { type: "integer", minimum: 1 },
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
