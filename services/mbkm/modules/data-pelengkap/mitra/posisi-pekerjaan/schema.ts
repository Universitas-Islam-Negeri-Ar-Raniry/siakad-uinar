export const id_posisi_pekerjaan = {
   type: "object",
   required: ["id_posisi_pekerjaan"],
   properties: {
      id_posisi_pekerjaan: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadPosisiPekerjaan = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
