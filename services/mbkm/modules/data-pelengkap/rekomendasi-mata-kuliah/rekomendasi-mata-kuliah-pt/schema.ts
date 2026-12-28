export const id_kurikulum_mbkm_pt = {
   type: "object",
   required: ["id_kurikulum_mbkm_pt"],
   properties: {
      id_kurikulum_mbkm_pt: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadKurikulumMbkmPt = {
   type: "object",
   required: ["id_all_pt", "id_program_studi_asal", "id_tahun_kurikulum_asal", "id_matakuliah_kurikulum"],
   properties: {
      id_all_pt: { type: "string", format: "uuid" },
      id_program_studi_asal: { type: "string", format: "uuid" },
      id_tahun_kurikulum_asal: { type: "string", format: "uuid" },
      id_matakuliah_kurikulum: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadCreateKurikulumMbkmPt = {
   type: "object",
   required: ["id_all_pt", "id_program_studi_asal", "id_tahun_kurikulum_asal", "id_matakuliah_kurikulum"],
   properties: {
      id_all_pt: { type: "string", format: "uuid" },
      id_program_studi_asal: { type: "string", format: "uuid" },
      id_tahun_kurikulum_asal: { type: "string", format: "uuid" },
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

export const queryFormOptionsKurikulumMbkmPt = {
   type: "object",
   properties: {
      id_program_studi_asal: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
      id_tahun_kurikulum_asal: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const cariPerguruanTinggiQuerySchema = {
   type: "object",
   required: ["search"],
   properties: {
      search: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

const optionalIdFilter = { type: "string", pattern: "^[0-9]*$" };
const optionalUuidFilter = { type: "string", anyOf: [{ maxLength: 0 }, { format: "uuid" }] };

export const kurikulumMbkmPtQuerySchema = {
   type: "object",
   required: ["limit", "page"],
   properties: {
      limit: { type: "number" },
      page: { type: "number" },
      search: { type: "string" },
      id_all_pt: optionalUuidFilter,
      id_program_studi_asal: optionalUuidFilter,
      id_tahun_kurikulum_asal: optionalIdFilter,
   },
};
