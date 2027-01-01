const uuid = { type: "string", format: "uuid" };

export const paramsTugasAkhir = {
   type: "object",
   required: ["id_tugas_akhir"],
   properties: { id_tugas_akhir: uuid },
};

export const paramsSyaratUjian = {
   type: "object",
   required: ["id_tugas_akhir", "id_syarat_tugas_akhir"],
   properties: { id_tugas_akhir: uuid, id_syarat_tugas_akhir: uuid },
};
