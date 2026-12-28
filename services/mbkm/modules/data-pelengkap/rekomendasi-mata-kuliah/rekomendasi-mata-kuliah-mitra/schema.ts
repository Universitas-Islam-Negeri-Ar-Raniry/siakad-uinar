export const id_kurikulum_mitra = {
   type: "object",
   required: ["id_kurikulum_mitra"],
   properties: {
      id_kurikulum_mitra: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadKurikulumMitra = {
   type: "object",
   required: ["id_instansi", "id_program_studi", "id_tahun_kurikulum", "id_matakuliah_kurikulum"],
   properties: {
      id_instansi: { type: "integer" },
      id_program_studi: { type: "string", format: "uuid" },
      id_posisi_pekerjaan_mitra: { type: ["string", "null"], format: "uuid" },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      id_matakuliah_kurikulum: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadCreateKurikulumMitra = {
   type: "object",
   required: ["id_instansi", "id_program_studi", "id_tahun_kurikulum", "id_matakuliah_kurikulum"],
   properties: {
      id_instansi: { type: "integer" },
      id_program_studi: { type: "string", format: "uuid" },
      id_posisi_pekerjaan_mitra: { type: ["string", "null"], format: "uuid" },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      id_matakuliah_kurikulum: {
         type: "array",
         minItems: 1,
         uniqueItems: true,
         items: { type: "string", format: "uuid" },
         errorMessage: { minItems: "Pilih minimal satu mata kuliah" },
      },
   },
   additionalProperties: false,
};

export const queryFormOptionsKurikulumMitra = {
   type: "object",
   properties: {
      id_instansi: { type: "integer" },
      id_program_studi: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

const optionalIdFilter = { type: "string", pattern: "^[0-9]*$" };
const optionalUuidFilter = { type: "string", anyOf: [{ maxLength: 0 }, { format: "uuid" }] };

export const kurikulumMitraQuerySchema = {
   type: "object",
   required: ["limit", "page"],
   properties: {
      limit: { type: "number" },
      page: { type: "number" },
      search: { type: "string" },
      id_instansi: optionalIdFilter,
      id_program_studi: optionalUuidFilter,
      id_tahun_kurikulum: optionalIdFilter,
   },
};
