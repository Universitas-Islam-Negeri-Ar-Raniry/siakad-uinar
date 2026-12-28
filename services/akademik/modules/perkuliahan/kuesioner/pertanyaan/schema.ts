export const id_pertanyaan_kuesioner = {
   type: "object",
   required: ["id_pertanyaan_kuesioner"],
   properties: {
      id_pertanyaan_kuesioner: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadPertanyaanKuesioner = {
   type: "object",
   required: ["pertanyaan", "id_kategori_edom", "id_periode", "id_tingkat_pend"],
   properties: {
      pertanyaan: { type: "string", minLength: 1 },
      id_kategori_edom: { type: "integer", minimum: 1 },
      id_periode: { type: "integer", minimum: 5 },
      id_tingkat_pend: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadSalinData = {
   type: "object",
   required: [
      "id_periode_sumber",
      "id_kategori_edom_sumber",
      "id_tingkat_pend_sumber",
      "id_periode_target",
      "id_kategori_edom_target",
      "id_tingkat_pend_target",
   ],
   properties: {
      id_periode_sumber: { type: "integer", minimum: 1 },
      id_kategori_edom_sumber: { type: "integer", minimum: 1 },
      id_tingkat_pend_sumber: { type: "string", format: "uuid" },
      id_periode_target: { type: "integer", minimum: 1 },
      id_kategori_edom_target: { type: "integer", minimum: 1 },
      id_tingkat_pend_target: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
