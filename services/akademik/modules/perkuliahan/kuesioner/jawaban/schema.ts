export const id_pilihan_jawaban_kuesioner = {
   type: "object",
   required: ["id_pilihan_jawaban_kuesioner"],
   properties: {
      id_pilihan_jawaban_kuesioner: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadPilihanJawabanKuesioner = {
   type: "object",
   required: ["id_periode", "id_tingkat_pend", "jawaban", "nilai"],
   properties: {
      id_periode: { type: "integer", minimum: 5 },
      id_tingkat_pend: { type: "string", format: "uuid" },
      jawaban: { type: "string", minLength: 1 },
      nilai: { type: "number", minimum: 1 },
   },
   additionalProperties: false,
};

export const payloadSalinData = {
   type: "object",
   required: ["id_periode_sumber", "id_tingkat_pend_sumber", "id_periode_target", "id_tingkat_pend_target"],
   properties: {
      id_periode_sumber: { type: "integer", minimum: 1 },
      id_tingkat_pend_sumber: { type: "string", format: "uuid" },
      id_periode_target: { type: "integer", minimum: 1 },
      id_tingkat_pend_target: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
