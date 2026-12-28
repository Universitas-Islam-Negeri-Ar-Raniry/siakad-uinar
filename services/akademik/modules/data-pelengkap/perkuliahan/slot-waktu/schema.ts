export const schemaBody = {
   type: "object",
   required: ["waktu", "jenis"],
   additionalProperties: false,
   properties: {
      waktu: { type: "string", pattern: "^([01]\\d|2[0-3]):([0-5]\\d)(:[0-5]\\d)?$" }, // 00:00 atau 00:00:00
      jenis: { type: "string", enum: ["pagi", "siang", "malam"] },
   },
};
