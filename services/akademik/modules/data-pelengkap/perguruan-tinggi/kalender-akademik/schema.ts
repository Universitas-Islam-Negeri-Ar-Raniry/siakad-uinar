export const schemaBody = {
   type: "object",
   required: ["tanggal_mulai", "tanggal_selesai", "id_kegiatan_akademik"],
   additionalProperties: false,
   properties: {
      tanggal_mulai: { type: "string", format: "date" },
      tanggal_selesai: { type: "string", format: "date" },
      id_kegiatan_akademik: { type: "string", format: "uuid" },
      id_periode: { type: "integer", minimum: 1 },
      keterangan: { type: ["string", "null"] },
      id_libur_akademik: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
   },
};
