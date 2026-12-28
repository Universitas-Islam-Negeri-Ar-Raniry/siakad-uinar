export const id_syarat_unggah_aktivitas = {
   type: "object",
   required: ["id_syarat_unggah_aktivitas"],
   properties: {
      id_syarat_unggah_aktivitas: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadSyaratUnggahAktivitas = {
   type: "object",
   required: ["id_jenis_aktivitas_mahasiswa", "nama"],
   properties: {
      id_jenis_aktivitas_mahasiswa: { type: "integer", minimum: 1 },
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
