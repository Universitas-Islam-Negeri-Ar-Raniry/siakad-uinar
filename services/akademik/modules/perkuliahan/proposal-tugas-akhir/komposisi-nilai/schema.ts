export const submitSchema = {
   type: "object",
   required: ["id_tingkat_pend", "id_unsur_nilai_proposal", "persentase"],
   properties: {
      id_tingkat_pend: { type: "string", format: "uuid" },
      id_unsur_nilai_proposal: { type: "string", format: "uuid" },
      persentase: { type: "number", minimum: 0 },
   },
   additionalProperties: false,
};
