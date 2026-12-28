export const search = {
   type: "object",
   required: ["search"],
   properties: {
      search: { type: "string", minLength: 1 },
   },
};

export const submitSchema = {
   type: "object",
   required: ["id_riwayat_pendidikan", "id_jenis_keluar", "tanggal_keluar", "id_periode_keluar", "keterangan"],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      id_jenis_keluar: { type: "string", minLength: 1 },
      tanggal_keluar: { type: "string", format: "date" },
      id_periode_keluar: { type: "number", minimum: 1 },
      keterangan: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
