export const schemaBody = {
   type: "object",
   required: ["id_jenis_matakuliah", "nama", "id_jenis_aktivitas_mahasiswa"],
   additionalProperties: false,
   properties: {
      id_jenis_matakuliah: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      id_jenis_aktivitas_mahasiswa: { type: "integer", minimum: 1 },
   },
};
