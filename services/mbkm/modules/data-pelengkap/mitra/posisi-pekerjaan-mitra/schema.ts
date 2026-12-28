export const id_posisi_pekerjaan_mitra = {
   type: "object",
   required: ["id_posisi_pekerjaan_mitra"],
   properties: {
      id_posisi_pekerjaan_mitra: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadPosisiPekerjaanMitra = {
   type: "object",
   required: ["id_posisi_pekerjaan", "aktif", "id_instansi"],
   properties: {
      id_posisi_pekerjaan: { type: "string", format: "uuid" },
      aktif: { type: "string", enum: ["IYA", "TIDAK"] },
      id_instansi: { type: "integer" },
   },
   additionalProperties: false,
};
