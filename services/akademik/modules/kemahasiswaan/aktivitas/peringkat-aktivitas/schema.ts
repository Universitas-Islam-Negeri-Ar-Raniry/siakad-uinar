export const id_peringkat_aktivitas = {
   type: "object",
   required: ["id_peringkat_aktivitas"],
   properties: {
      id_peringkat_aktivitas: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadPeringkatAktivitas = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
