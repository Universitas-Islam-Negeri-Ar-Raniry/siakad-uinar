export const id_ukuran_mitra = {
   type: "object",
   required: ["id_ukuran_mitra"],
   properties: {
      id_ukuran_mitra: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadUkuranMitra = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
