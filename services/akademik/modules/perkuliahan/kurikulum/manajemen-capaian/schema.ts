export interface GetAllFilter {
   take: number;
   skip: number;
   search: string;
   id_tahun_kurikulum: string;
   id_program_studi: string;
}

export const schemaBody = {
   type: "object",
   properties: {
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      id_program_studi: {
         type: "string",
         format: "uuid",
      },
   },
   required: ["id_tahun_kurikulum", "id_program_studi"],
   additionalProperties: false,
};

export const schemaBodyManajemenPL = {
   type: "object",
   properties: {
      id_manajemen_capaian: { type: "string", format: "uuid" },
      kode: { type: "string", minLength: 1 },
      profil_lulusan: { type: "string", minLength: 1 },
      deskripsi: { type: "string", minLength: 1 },
      deskripsi_en: { type: ["string", "null"] },
      profesi_lulusan: { type: "string", minLength: 1 },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
   },
   required: ["id_manajemen_capaian", "kode", "profil_lulusan", "deskripsi", "profesi_lulusan", "id_tahun_kurikulum"],
   additionalProperties: false,
};

export const schemaBodyManajemenCPL = {
   type: "object",
   properties: {
      id_manajemen_capaian: { type: "string", format: "uuid" },
      kode: { type: "string", minLength: 1 },
      deskripsi: { type: "string", minLength: 1 },
      deskripsi_en: { type: ["string", "null"] },
      target: { type: ["number", "null"] },
      id_kategori_cpl: { type: "string", format: "uuid" },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
   },
   required: ["id_manajemen_capaian", "kode", "deskripsi", "target", "id_kategori_cpl", "id_tahun_kurikulum"],
   additionalProperties: false,
};

export const schemaBodyPemetaanPLCPL = {
   type: "object",
   required: ["id_tahun_kurikulum", "id_manajemen_capaian"],
   properties: {
      pemetaan_pl_cpl: {
         type: "object",
         additionalProperties: {
            type: "object",
            additionalProperties: {
               type: "boolean",
            },
         },
      },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      id_manajemen_capaian: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

const schemaIDManajemenCapaian = {
   type: "object",
   required: ["id_manajemen_capaian"],
   properties: {
      id_manajemen_capaian: { type: "string", format: "uuid" },
   },
};

export const schemaPemetaanCPL_MK = {
   type: "object",
   required: ["id_manajemen_capaian", "id_tahun_kurikulum", "pemetaan_cpl_mk"],
   properties: {
      id_manajemen_capaian: { type: "string", format: "uuid" },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      pemetaan_cpl_mk: {
         type: "array",
         items: {
            type: "object",
            required: ["id_matakuliah", "semester", "kode_mk", "nama_mk", "sks_mk", "pemetaan"],
            properties: {
               id_matakuliah: { type: "string", format: "uuid" },
               semester: { type: "number", minimum: 1 },
               kode_mk: { type: "string", minLength: 1 },
               nama_mk: { type: "string", minLength: 1 },
               sks_mk: { type: "number", minimum: 1 },
               pemetaan: {
                  type: "array",
                  items: {
                     type: "object",
                     required: ["id_manajemen_capaian", "id_matakuliah", "id_manajemen_cpl", "id_tahun_kurikulum", "is_digunakan"],
                     properties: {
                        id_manajemen_capaian: { type: "string", format: "uuid" },
                        id_matakuliah: { type: "string", format: "uuid" },
                        id_manajemen_cpl: { type: "string", format: "uuid" },
                        id_tahun_kurikulum: { type: "string", format: "uuid" },
                        is_digunakan: { type: "string", enum: ["IYA", "TIDAK"] },
                     },
                     additionalProperties: false,
                  },
               },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

const paramsGetAllManajemenPL = {
   type: "object",
   properties: {
      id_manajemen_capaian: { type: "string", format: "uuid" },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
   },
   required: ["id_manajemen_capaian", "id_tahun_kurikulum"],
};

const paramsUniqueManajemenPL = {
   type: "object",
   properties: {
      id_manajemen_capaian: { type: "string", format: "uuid" },
      id_manajemen_pl: { type: "string", format: "uuid" },
   },
   required: ["id_manajemen_capaian", "id_manajemen_pl"],
};

export const id_manajemen_pl = {
   type: "object",
   properties: {
      id_manajemen_pl: { type: "string", format: "uuid" },
   },
   required: ["id_manajemen_pl"],
};

export const id_manajemen_capaian = {
   type: "object",
   required: ["id_manajemen_capaian"],
   properties: {
      id_manajemen_capaian: { type: "string", format: "uuid" },
   },
};

export const id_tahun_kurikulum = {
   type: "object",
   required: ["id_tahun_kurikulum"],
   properties: {
      id_tahun_kurikulum: { type: "string", format: "uuid" },
   },
};

export const id_program_studi = {
   type: "object",
   required: ["id_program_studi"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
   },
};
