export const schemaBody = {
   type: "object",
   required: ["nama"],
   additionalProperties: false,
   properties: {
      nama: { type: "string", minLength: 1 },
   },
};
