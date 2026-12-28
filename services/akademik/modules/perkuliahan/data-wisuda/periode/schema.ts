export const payloadPeriodeWisuda = {
   type: "object",
   required: ["nama", "id_periode"],
   properties: {
      nama: { type: "string", minLength: 1 },
      id_periode: { type: "number", minimum: 5 },
   },
   additionalProperties: false,
};

export const id_periode_wisuda = {
   type: "object",
   required: ["id_periode_wisuda"],
   properties: {
      id_periode_wisuda: { type: "string", format: "uuid" },
   },
};
