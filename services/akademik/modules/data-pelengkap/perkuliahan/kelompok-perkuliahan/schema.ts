export const schemaBody = {
   type: "object",
   required: ["urutan", "nama"],
   additionalProperties: false,
   properties: {
      urutan: { type: "integer", minimum: 1 },
      nama: { type: "string", minLength: 1 },
   },
};
