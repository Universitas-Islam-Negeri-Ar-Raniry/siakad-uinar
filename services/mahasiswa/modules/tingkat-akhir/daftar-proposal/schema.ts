export const payloadProposal = {
   type: "object",
   required: ["topik", "judul", "abstrak"],
   properties: {
      topik: { type: "string", minLength: 1, maxLength: 255 },
      topik_en: { type: ["string", "null"], maxLength: 255 },
      judul: { type: "string", minLength: 1, maxLength: 500 },
      judul_en: { type: ["string", "null"], maxLength: 500 },
      abstrak: { type: "string", minLength: 1, maxLength: 20000 },
   },
   additionalProperties: false,
};
