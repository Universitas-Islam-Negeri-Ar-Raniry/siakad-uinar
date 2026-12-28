export const schemaBody = {
   type: "object",
   properties: {
      jenjang: { type: "string", minLength: 1 },
      keterangan: { type: "string", minLength: 1 },
      masa_studi: { type: "integer", minimum: 1 },
      max_cuti: { type: ["integer", "null"] },
      max_studi: { type: "integer", minimum: 1 },
   },
   required: ["jenjang", "masa_studi", "max_studi"],
   additionalProperties: false,
};
