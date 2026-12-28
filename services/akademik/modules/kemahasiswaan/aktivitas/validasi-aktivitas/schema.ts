export const id_riwayat_pendidikan = {
   type: "object",
   required: ["id_riwayat_pendidikan"],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadAktivitasPrestasi = {
   type: "object",
   required: ["aktivitas_prestasi"],
   properties: {
      aktivitas_prestasi: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id", "valid", "tampil_di_skpi"],
            properties: {
               id: { type: "string", format: "uuid" },
               valid: { type: "string", enum: ["BELUM_DIVALIDASI", "VALID", "TIDAK_VALID"] },
               tampil_di_skpi: { type: "string", enum: ["IYA", "TIDAK"] },
               keterangan: { type: ["string", "null"] },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};
