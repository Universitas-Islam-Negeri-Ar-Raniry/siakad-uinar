export const id_all_pt = {
   type: "object",
   required: ["id_all_pt"],
   properties: {
      id_all_pt: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadPerguruanTinggiLuar = {
   type: "object",
   required: ["nama"],
   properties: {
      kode: { type: ["string", "null"] },
      nama: { type: "string", minLength: 1 },
      nama_singkat: { type: ["string", "null"] },
   },
   additionalProperties: false,
};
