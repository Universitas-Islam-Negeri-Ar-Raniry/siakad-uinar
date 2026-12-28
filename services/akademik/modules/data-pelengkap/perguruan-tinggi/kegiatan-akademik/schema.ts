export const schemaBody = {
   type: "object",
   required: ["kode", "nama"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
