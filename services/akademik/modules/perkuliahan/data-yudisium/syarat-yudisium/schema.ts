export interface FilterParams {
   take: number;
   skip: number;
   search?: string;
}

export const id_syarat_yudisium = {
   type: "object",
   required: ["id_syarat_yudisium"],
   properties: {
      id_syarat_yudisium: { type: "string", format: "uuid" },
   },
};

export const payloadSyaratYudisium = {
   type: "object",
   required: [],
   properties: {
      nama: { type: "string", minLength: 1 },
      keterangan: { type: "string", minLength: 1 },
      aktif: { type: "string", enum: ["IYA", "TIDAK"] },
   },
   additionalProperties: false,
};
