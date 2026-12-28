export const id_jenis_aktivitas = {
   type: "object",
   required: ["id_jenis_aktivitas"],
   properties: {
      id_jenis_aktivitas: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const payloadJenisAktivitas = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
      nama_en: { type: ["string", "null"] },
      deskripsi_kegiatan: { type: ["string", "null"] },
   },
   additionalProperties: false,
};
