export const payloadPeriode = {
   type: "object",
   required: ["id_periode", "tanggal_awal_penawaran", "tanggal_akhir_penawaran", "minimal_jumlah_pendaftar", "status", "periode"],
   properties: {
      id_periode: { type: "number", minimum: 5 },
      tanggal_awal_penawaran: { type: "string", format: "date" },
      tanggal_akhir_penawaran: { type: "string", format: "date" },
      minimal_jumlah_pendaftar: { type: "number", minimum: 1 },
      status: { type: "string", enum: ["AKTIF", "TIDAK_AKTIF"] },
      periode: {
         type: "object",
         required: ["tanggal_awal_kuliah", "tanggal_akhir_kuliah", "nama"],
         properties: {
            tanggal_awal_kuliah: { type: "string", format: "date" },
            tanggal_akhir_kuliah: { type: "string", format: "date" },
            nama: { type: "string", minLength: 1 },
         },
         additionalProperties: false,
      },
   },
   additionalProperties: false,
};

export const id_periode = {
   type: "object",
   required: ["id_periode"],
   properties: {
      id_periode: { type: "number", minimum: 5 },
   },
   additionalProperties: false,
};
