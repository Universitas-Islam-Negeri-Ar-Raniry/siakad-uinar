export const id_riwayat_pendidikan = {
   type: "object",
   required: ["id_riwayat_pendidikan"],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
