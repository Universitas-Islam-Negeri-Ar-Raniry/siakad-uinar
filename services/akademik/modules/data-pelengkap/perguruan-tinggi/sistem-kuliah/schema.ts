export const schemaBody = {
   type: "object",
   properties: {
      nama: {
         type: "string",
         minLength: 1,
      },
   },
   required: ["nama"],
};
