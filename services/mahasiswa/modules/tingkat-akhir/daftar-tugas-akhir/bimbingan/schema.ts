const uuid = { type: "string", format: "uuid" };

export const paramsTugasAkhir = {
   type: "object",
   required: ["id_tugas_akhir"],
   properties: { id_tugas_akhir: uuid },
};

export const paramsBimbingan = {
   type: "object",
   required: ["id_tugas_akhir", "id_konsultasi_bimbingan_ta"],
   properties: { id_tugas_akhir: uuid, id_konsultasi_bimbingan_ta: uuid },
};
