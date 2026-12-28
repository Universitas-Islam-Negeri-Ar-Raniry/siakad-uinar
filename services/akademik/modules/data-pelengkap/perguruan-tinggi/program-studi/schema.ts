import { ID_LEMBAGA_AKREDITASI_BAN_PT } from "./constants";

export const schemaBody = {
   type: "object",
   properties: {
      id_fakultas: { type: "string", format: "uuid" },
      kode: { type: "string" },
      nama: { type: "string" },
      nama_en: { type: ["string", "null"] },
      id_jenjang_pend: { type: "string", format: "uuid" },
      gelar: { type: ["string", "null"] },
      gelar_singkat: { type: ["string", "null"] },
      gelar_en: { type: ["string", "null"] },
      gelar_singkat_en: { type: ["string", "null"] },
      status: { type: ["string", "null"], enum: ["AKTIF", "TIDAK_AKTIF", null] },
      status_spmb: { type: ["string", "null"], enum: ["AKTIF", "TIDAK_AKTIF", null] },
      nama_singkat: { type: "string" },
      nomor_urut: { type: ["string", "null"], pattern: "^([0-9]{2})?$" },
      pejabat_program_studi: {
         type: "object",
         properties: {
            ketua: {
               type: "object",
               properties: {
                  value: { type: ["string", "null"] },
                  label: { type: ["string", "null"] },
               },
            },
            sekretaris: {
               type: "object",
               properties: {
                  value: { type: ["string", "null"] },
                  label: { type: ["string", "null"] },
               },
            },
         },
      },
      informasi_akademik_program_studi: {
         type: "object",
         properties: {
            sks_lulus_minimal: { type: "integer", minimum: 1 },
            ipk_lulus_minimal: { type: "number", minimum: 1, maximum: 4 },
            tugas_akhir_wajib_untuk_kelulusan: { type: "string", enum: ["AKTIF", "TIDAK_AKTIF"] },
            id_jenis_aktivitas_mahasiswa: { type: "integer", minimum: 1 },
            maks_dosen_pembimbing: { type: "integer", minimum: 1 },
            maks_dosen_penguji: { type: "integer", minimum: 1 },
         },
         required: [
            "sks_lulus_minimal",
            "ipk_lulus_minimal",
            "tugas_akhir_wajib_untuk_kelulusan",
            "id_jenis_aktivitas_mahasiswa",
            "maks_dosen_pembimbing",
            "maks_dosen_penguji",
         ],
      },
      akreditasi_program_studi: {
         type: "object",
         properties: {
            id_lembaga_akreditasi: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
            id_akreditasi: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
            nilai: { type: ["number", "null"] },
            no_sk_akreditasi: { type: ["string", "null"] },
            tanggal_sk_akreditasi: { type: ["string", "null"], format: "date" },
            tanggal_berlaku_akreditasi: { type: ["string", "null"], format: "date" },
            tanggal_berakhir_akreditasi: { type: ["string", "null"], format: "date" },
            id_kelompok_prodi: { type: ["string", "null"] },
            id_kebutuhan_lulusan: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
         },
         allOf: [
            {
               if: {
                  required: ["id_lembaga_akreditasi"],
                  properties: {
                     id_lembaga_akreditasi: {
                        anyOf: [{ const: ID_LEMBAGA_AKREDITASI_BAN_PT }],
                     },
                  },
               },
               then: {
                  required: ["id_kelompok_prodi", "id_kebutuhan_lulusan"],
                  properties: {
                     id_kelompok_prodi: { type: "string", minLength: 1 },
                     id_kebutuhan_lulusan: { type: "string", format: "uuid" },
                  },
               },
            },
         ],
      },
      kontak_program_studi: {
         type: "object",
         properties: {
            alamat: { type: ["string", "null"] },
            telepon: { type: ["string", "null"] },
            email: {
               anyOf: [{ type: "null" }, { type: "string", format: "email", minLength: 1 }],
            },
            website: { type: ["string", "null"] },
         },
      },
      informasi_program_studi: {
         type: "object",
         properties: {
            deskripsi: { type: ["string", "null"] },
            visi: { type: ["string", "null"] },
            misi: { type: ["string", "null"] },
            kompetensi: { type: ["string", "null"] },
            capaian: { type: ["string", "null"] },
         },
      },
   },
   required: ["id_fakultas", "kode", "nama", "nama_singkat", "id_jenjang_pend", "informasi_akademik_program_studi"],
   additionalProperties: false,
};

export const id_program_studi = {
   type: "object",
   required: ["id_program_studi"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
   },
};

export const paramsIdUuid = {
   type: "object",
   required: ["id"],
   properties: {
      id: { type: "string", format: "uuid" },
   },
};
