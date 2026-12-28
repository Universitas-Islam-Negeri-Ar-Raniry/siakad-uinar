export const schemaBody = {
   type: "object",
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      id_mapping_jenis_matakuliah: { type: "string", format: "uuid" },
      id_kelompok_matakuliah: { type: "string", minLength: 1 },
      sks_tatap_muka: { type: ["number", "null"] },
      sks_praktek: { type: ["number", "null"] },
      sks_praktek_lapangan: { type: ["number", "null"] },
      sks_simulasi: { type: ["string", "null"] },
      metode_kuliah: { type: ["string", "null"] },
      ada_sap: { type: ["string", "null"], enum: ["ADA", "TIDAK_ADA", null] },
      ada_silabus: { type: ["string", "null"], enum: ["ADA", "TIDAK_ADA", null] },
      ada_bahan_ajar: { type: ["string", "null"], enum: ["ADA", "TIDAK_ADA", null] },
      ada_acara_praktek: { type: ["string", "null"], enum: ["ADA", "TIDAK_ADA", null] },
      ada_diktat: { type: ["string", "null"], enum: ["ADA", "TIDAK_ADA", null] },
      tanggal_mulai_efektif: { type: ["string", "null"], format: "date" },
      tanggal_akhir_efektif: { type: ["string", "null"], format: "date" },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      sks: { type: "number", minimum: 1 },
      id_matakuliah: { type: ["string", "null"] },
      nama_en: { type: ["string", "null"] },
      id_program_studi: { type: "string", format: "uuid" },
      merupakan_mku: { type: ["string"], enum: ["IYA", "BUKAN"] },
      koordinator_matakuliah: {
         type: ["object", "null"],
         required: ["value", "label"],
         additionalProperties: false,
         properties: {
            value: { type: ["string", "null"] },
            label: { type: ["string", "null"] },
         },
      },
      pengembang_rps: {
         type: "array",
         items: {
            type: ["object", "null"],
            required: ["value", "label"],
            additionalProperties: false,
            properties: {
               value: { type: ["string", "null"] },
               label: { type: ["string", "null"] },
            },
         },
      },
   },
   required: [
      "kode",
      "nama",
      "id_mapping_jenis_matakuliah",
      "id_kelompok_matakuliah",
      "id_tahun_kurikulum",
      "sks",
      "id_program_studi",
      "merupakan_mku",
   ],
   additionalProperties: false,
};

export const schemaPemetaanCPL = {
   type: "object",
   required: ["pemetaan_cpl_mk"],
   properties: {
      pemetaan_cpl_mk: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_manajemen_capaian", "id_matakuliah", "id_manajemen_cpl", "id_tahun_kurikulum", "is_digunakan", "manajemen_cpl"],
            properties: {
               id_manajemen_capaian: { type: "string", format: "uuid" },
               id_matakuliah: { type: "string", format: "uuid" },
               id_manajemen_cpl: { type: "string", format: "uuid" },
               id_tahun_kurikulum: { type: "string", format: "uuid" },
               is_digunakan: { type: "string", enum: ["IYA", "TIDAK"] },
               manajemen_cpl: {
                  type: "object",
                  required: ["kode"],
                  properties: {
                     kode: { type: "string", minLength: 1 },
                  },
                  additionalProperties: false,
               },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

const schemaBodyCPMK = {
   type: "object",
   properties: {
      id: { type: ["integer", "null"] },
      id_matakuliah: { type: ["integer", "null"] },
      kode: { type: "string" },
      deskripsi: { type: "string" },
      deskripsi_en: { type: ["string", "null"] },
   },
   required: ["kode", "deskripsi"],
   additionalProperties: false,
};

export const schemaUpdateRPS = {
   type: "object",
   properties: {
      id_periode: { type: "integer", minimum: 5 },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      id_matakuliah: { type: "string", format: "uuid" },
      tanggal_penyusunan: { type: "string", format: "date" },
      deskripsi: { type: "string", minLength: 1 },
      deskripsi_en: { type: ["string", "null"] },
      tujuan: { type: "string", minLength: 1 },
      materi: { type: ["string", "null"] },
      pustaka_utama: { type: ["string", "null"] },
      pustaka_pendukung: { type: ["string", "null"] },
      media_perangkat_lunak: { type: ["string", "null"] },
      media_perangkat_keras: { type: ["string", "null"] },
   },
   required: ["id_tahun_kurikulum", "tanggal_penyusunan", "tujuan", "id_periode"],
   additionalProperties: false,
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

export const id_matakuliah = {
   type: "object",
   required: ["id_matakuliah"],
   properties: {
      id_matakuliah: { type: "string", format: "uuid" },
   },
};

export const schemaBodyPemetaanCPMK = {
   type: "object",
   required: ["pemetaan_cpmk"],
   properties: {
      pemetaan_cpmk: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_matakuliah", "id_tahun_kurikulum", "id_program_studi", "kode", "deskripsi", "pemetaan_cpmk_cpl"],
            properties: {
               id_matakuliah: { type: "string", format: "uuid" },
               id_tahun_kurikulum: { type: "string", format: "uuid" },
               id_program_studi: { type: "string", format: "uuid" },
               kode: { type: "string", minLength: 1 },
               deskripsi: { type: "string", minLength: 1 },
               deskripsi_en: { type: ["string", "null"] },
               target: { type: ["number", "null"] },
               pemetaan_cpmk_cpl: {
                  type: "array",
                  minItems: 1,
                  items: {
                     type: "object",
                     required: [],
                     properties: {
                        id_pemetaan_cpmk: {
                           anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }],
                        },
                        id_manajemen_cpl: { type: "string", format: "uuid" },
                        nilai: { type: ["number", "null"] },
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
   /* type: "object",
   required: ["pemetaan_cpmk"],
   properties: {
      pemetaan_cpmk: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_matakuliah", "id_tahun_kurikulum", "id_program_studi", "kode", "deskripsi", "bobot"],
            properties: {
               id_matakuliah: { type: "string", format: "uuid" },
               id_tahun_kurikulum: { type: "string", format: "uuid" },
               id_program_studi: {
                  type: "string",
                  format: "uuid",
               },
               kode: {
                  type: "string",
                  minLength: 1,
               },
               deskripsi: {
                  type: "string",
                  minLength: 1,
               },
               deskripsi_en: {
                  type: "string",
               },
               target: {
                  type: "number",
               },
               bobot: {
                  type: "number",
                  minimum: 0,
               },
               cpl: {
                  type: "object",
                  minProperties: 1,
                  propertyNames: {
                     pattern: "^\\d+$",
                  },
                  additionalProperties: {
                     type: "string",
                     pattern: "^\\d+(\\.\\d+)?$",
                  },
               },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false, */
};

export const id_pemetaan_cpmk = {
   type: "object",
   required: ["id_pemetaan_cpmk"],
   properties: {
      id_pemetaan_cpmk: { type: "string", format: "uuid" },
   },
};

export const schemaBodyRencanaPembelajaran = {
   type: "object",
   required: [
      "id_tahun_kurikulum",
      "id_matakuliah",
      "id_program_studi",
      "sesi",
      "id_jenis_pertemuan",
      "materi",
      "id_periode",
      "mapping_cpmk_pembelajaran",
   ],
   properties: {
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      id_matakuliah: { type: "string", format: "uuid" },
      id_program_studi: { type: "string", format: "uuid" },
      sesi: { type: "integer", minimum: 1 },
      id_jenis_pertemuan: { type: "string", format: "uuid" },
      materi: { type: "string", minLength: 1 },
      materi_en: { type: ["string", "null"] },
      indikator_penilaian: { type: ["string", "null"] },
      kriteria_penilaian: { type: ["string", "null"] },
      metode_pembelajaran_luring: { type: ["string", "null"] },
      metode_pembelajaran_daring: { type: ["string", "null"] },
      bobot_penilaian: { type: ["number", "null"], minimum: 0 },
      mapping_cpmk_pembelajaran: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            additionalProperties: false,
            required: ["value", "label"],
            properties: {
               value: {
                  type: "string",
                  minLength: 1,
               },
               label: {
                  type: "string",
                  minLength: 1,
               },
            },
         },
      },
      id_periode: { type: "integer", minimum: 5 },
   },
   additionalProperties: false,
};

export const id_rencana_pembelajaran = {
   type: "object",
   required: ["id_rencana_pembelajaran"],
   properties: {
      id_rencana_pembelajaran: { type: "string", format: "uuid" },
   },
};

export const schemaBodyRencanaEvaluasi = {
   type: "object",
   required: ["rencana_evaluasi"],
   properties: {
      rencana_evaluasi: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: [
               "id_periode",
               "id_matakuliah",
               "id_tahun_kurikulum",
               "id_program_studi",
               "id_unsur_nilai",
               "bobot",
               "id_syarat_lulus_evaluasi",
               "rencana_evaluasi_cpmk",
            ],
            properties: {
               id_matakuliah: { type: "string", format: "uuid" },
               id_tahun_kurikulum: { type: "string", format: "uuid" },
               id_program_studi: { type: "string", format: "uuid" },
               id_unsur_nilai: { type: "string", format: "uuid" },
               bobot: { type: "number", minimum: 0 },
               id_syarat_lulus_evaluasi: { type: "string", minLength: 1 },
               id_periode: { type: "integer", minimum: 5 },
               rencana_evaluasi_cpmk: {
                  type: "array",
                  minItems: 1,
                  items: {
                     type: "object",
                     required: ["id_pemetaan_cpmk"],
                     properties: {
                        id_pemetaan_cpmk: { type: "string", format: "uuid" },
                        nilai: { type: ["number", "null"], minimum: 0 },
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

export const id_periode = {
   type: "object",
   required: ["id_periode"],
   properties: {
      id_periode: { type: "number", minimum: 1 },
   },
};
