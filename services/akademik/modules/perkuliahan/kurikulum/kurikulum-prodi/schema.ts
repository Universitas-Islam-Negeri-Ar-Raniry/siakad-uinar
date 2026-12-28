export const schemaBody = {
   type: "object",
   properties: {
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      id_program_studi: {
         type: "string",
         format: "uuid",
      },
      jenis: {
         type: "string",
         enum: ["OBE", "NON_OBE"],
      },
   },
   required: ["id_tahun_kurikulum", "id_program_studi", "jenis"],
   additionalProperties: false,
};

export const id_program_studi = {
   type: "object",
   required: ["id_program_studi"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
   },
};

export const id_tahun_kurikulum = {
   type: "object",
   required: ["id_tahun_kurikulum"],
   properties: {
      id_tahun_kurikulum: { type: "string", format: "uuid" },
   },
};

export const id_kurikulum_prodi = {
   type: "object",
   required: ["id_kurikulum_prodi"],
   properties: {
      id_kurikulum_prodi: { type: "string", format: "uuid" },
   },
};

export const id_matakuliah_kurikulum = {
   type: "object",
   required: ["id_matakuliah_kurikulum"],
   properties: {
      id_matakuliah_kurikulum: { type: "string", format: "uuid" },
   },
};

export const schemaUpdateSkalaNilai = {
   type: "object",
   required: ["skala_nilai"],
   properties: {
      skala_nilai: {
         type: "array",
         items: {
            type: "object",
            required: ["id", "is_default", "bobot", "nilai_bawah", "nilai_atas"],
            properties: {
               id: { type: "string", format: "uuid" },
               is_default: { type: "string", enum: ["IYA", "BUKAN"] },
               bobot: { type: "number", minimum: 0 },
               nilai_bawah: { type: "number", minimum: 0 },
               nilai_atas: { type: "number", minimum: 0 },
               keterangan: { type: ["string", "null"] },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const schemaSubmitMAtakuliahKurikulum = {
   type: "object",
   required: ["matakuliah", "id_program_studi", "id_matakuliah", "semester", "nilai_min", "status", "id_kurikulum_prodi", "is_paket"],
   properties: {
      matakuliah: {
         type: "object",
         required: ["value", "label"],
         properties: {
            value: { type: "string", minLength: 1 },
            label: { type: "string", minLength: 1 },
         },
      },
      id_program_studi: { type: "string", format: "uuid" },
      id_matakuliah: { type: "string", format: "uuid" },
      semester: { type: "number", minimum: 1 },
      nilai_min: { type: "string", format: "uuid" },
      status: { type: "string", enum: ["WAJIB", "PILIHAN"] },
      id_kurikulum_prodi: { type: "string", format: "uuid" },
      is_paket: { type: "string", enum: ["IYA", "TIDAK"] },
   },
   additionalProperties: false,
};

export const schemaUpdateMatakuliahKurikulum = {
   type: "object",
   required: ["matakuliah", "id_program_studi", "id_matakuliah", "semester", "nilai_min", "status", "id_kurikulum_prodi", "is_paket"],
   properties: {
      matakuliah: {
         type: "object",
         required: ["value", "label"],
         properties: {
            value: { type: "string", minLength: 1 },
            label: { type: "string", minLength: 1 },
         },
      },
      id_program_studi: { type: "string", format: "uuid" },
      id_matakuliah: { type: "string", format: "uuid" },
      semester: { type: "number", minimum: 1 },
      nilai_min: { type: "string", format: "uuid" },
      status: { type: "string", enum: ["WAJIB", "PILIHAN"] },
      id_kurikulum_prodi: { type: "string", format: "uuid" },
      is_paket: { type: "string", enum: ["IYA", "TIDAK"] },
      topik: { type: ["string", "null"] },
      kompetensi_dasar: { type: ["string", "null"] },
      konsentrasi: {
         type: "array",
         items: {
            type: "object",
            properties: {
               id: {
                  type: "string",
                  format: "uuid",
               },
               nama: {
                  type: "string",
                  minLength: 1,
               },
               checked: {
                  type: "boolean",
               },
            },
            required: ["id", "nama", "checked"],
            additionalProperties: false,
         },
      },
      prasyarat: {
         type: "array",
         items: {
            type: "object",
            properties: {
               id: { type: "string", format: "uuid" },
               semester: {
                  type: "integer",
               },
               id_jenis_syarat_matkul_prasyarat: {
                  type: "string",
               },
               checked: {
                  type: "boolean",
               },
               matakuliah: {
                  type: "object",
                  properties: {
                     kode: {
                        type: "string",
                     },
                     nama: {
                        type: "string",
                     },
                     sks: {
                        type: "integer",
                     },
                  },
                  required: ["kode", "nama", "sks"],
               },
            },
            required: ["id", "semester", "id_jenis_syarat_matkul_prasyarat", "checked", "matakuliah"],
            allOf: [
               {
                  if: {
                     properties: {
                        checked: {
                           const: true,
                        },
                     },
                  },
                  then: {
                     properties: {
                        id_jenis_syarat_matkul_prasyarat: {
                           type: "string",
                           minLength: 1,
                        },
                     },
                  },
               },
            ],
         },
      },
   },
   additionalProperties: false,
};

export const schemaSubmitMatakuliahPrasyarat = {
   type: "object",
   required: ["matakuliah_prasyarat", "id_matakuliah_kurikulum"],
   properties: {
      id_matakuliah_kurikulum: { type: "string", format: "uuid" },
      matakuliah_prasyarat: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            properties: {
               id: { type: "string", format: "uuid" },
               jenis: { type: "string", format: "uuid" },
            },
            required: ["id", "jenis"],
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_skala_nilai_kurikulum = {
   type: "object",
   required: ["id_skala_nilai_kurikulum"],
   properties: {
      id_skala_nilai_kurikulum: { type: "string", format: "uuid" },
   },
};

export const submitSchemaSkalaNilaiKurikulum = {
   type: "object",
   required: ["id_skala_nilai", "id_tahun_kurikulum", "id_kurikulum_prodi", "nilai_bawah", "nilai_atas", "grade"],
   properties: {
      id_skala_nilai: { type: "string", format: "uuid" },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      id_kurikulum_prodi: { type: "string", format: "uuid" },
      bobot: { type: "number" },
      nilai_bawah: { type: "number" },
      nilai_atas: { type: "number" },
      keterangan: { type: ["string", "null"] },
      is_default: { type: ["string", "null"], enum: ["IYA", "BUKAN", null] },
      grade: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const payloadPredikatKelulusan = {
   type: "object",
   required: ["predikat_kelulusan", "id_kurikulum_prodi"],
   properties: {
      id_kurikulum_prodi: { type: "string", format: "uuid" },
      predikat_kelulusan: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["kode", "nama_id", "nama_en", "ipk_minimal", "ipk_maksimal"],
            properties: {
               kode: { type: "string", minLength: 1 },
               nama_id: { type: "string", minLength: 1 },
               nama_en: { type: "string", minLength: 1 },
               ipk_minimal: { type: "number", minimum: 1 },
               ipk_maksimal: { type: "number", minimum: 1 },
               masa_studi: { type: "number", minimum: 0 },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};
