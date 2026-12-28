export interface GetAllFilter {
   take: number;
   skip: number;
}

export const id_tahap_tugas_akhir = {
   type: "object",
   required: ["id_tahap_tugas_akhir"],
   properties: {
      id_tahap_tugas_akhir: { type: "string", format: "uuid" },
   },
};

export const payloadTahap = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
