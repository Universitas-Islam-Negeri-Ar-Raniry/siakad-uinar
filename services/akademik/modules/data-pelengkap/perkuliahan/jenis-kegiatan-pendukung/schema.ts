export const schemaBody = {
   type: "object",
   required: ["kode", "nama"],
   additionalProperties: false,
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
   },
};
