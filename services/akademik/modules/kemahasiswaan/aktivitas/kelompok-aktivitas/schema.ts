export const id_kelompok_aktivitas_mahasiswa = {
   type: "object",
   required: ["id_kelompok_aktivitas_mahasiswa"],
   properties: {
      id_kelompok_aktivitas_mahasiswa: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadKelompokAktivitasMahasiswa = {
   type: "object",
   required: ["id_jenis_aktivitas_mahasiswa", "id_parent", "nama", "nama_en", "poin", "aktif"],
   properties: {
      id_jenis_aktivitas_mahasiswa: { type: "integer", minimum: 1 },
      id_parent: {
         anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }],
      },
      nama: { type: "string", minLength: 3 },
      nama_en: { type: "string", minLength: 3 },
      poin: { type: "number", minimum: 0 },
      aktif: { type: "string", enum: ["IYA", "TIDAK"] },
   },
   if: {
      properties: {
         id_jenis_aktivitas_mahasiswa: { const: 12 },
      },
      required: ["id_jenis_aktivitas_mahasiswa"],
   },
   then: {
      required: ["id_jenis_prestasi"],
      properties: {
         id_jenis_prestasi: { type: "integer", minimum: 1 },
      },
   },
   additionalProperties: false,
};
