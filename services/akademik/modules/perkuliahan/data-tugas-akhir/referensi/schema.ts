export const submitSchema = {
   type: "object",
   required: ["nama", "aktif"],
   properties: {
      nama: { type: "string", minLength: 1 },
      aktif: { type: "string", enum: ["IYA", "TIDAK"] },
   },
   additionalProperties: false,
};
