export const schemaBody = {
   type: "object",
   properties: {
      id_periode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      tanggal_awal_kuliah: { type: "string", format: "date" },
      tanggal_akhir_kuliah: { type: "string", format: "date" },
      tanggal_awal_uts: { type: ["string", "null"], format: "date" },
      tanggal_akhir_uts: { type: ["string", "null"], format: "date" },
      status: {
         anyOf: [{ type: "null" }, { type: "string", enum: ["AKTIF", "TIDAK_AKTIF"] }],
      },
   },
   required: ["id_periode", "tanggal_awal_kuliah", "tanggal_akhir_kuliah", "nama"],
   additionalProperties: false,
};
