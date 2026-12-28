export interface GetAllFilter {
   take: number;
   skip: number;
}

export const id_unsur_nilai_tugas_akhir = {
   type: "object",
   required: ["id_unsur_nilai_tugas_akhir"],
   properties: {
      id_unsur_nilai_tugas_akhir: { type: "string", format: "uuid" },
   },
};

export const payloadUnsurNilai = {
   type: "object",
   required: ["kode", "nama"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
