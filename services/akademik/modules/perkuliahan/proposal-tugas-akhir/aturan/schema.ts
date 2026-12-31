export const submitSchema = {
   type: "object",
   required: ["id_periode", "id_program_studi", "id_jenis_aktivitas_mahasiswa"],
   properties: {
      id_periode: { type: "number", minimum: 1 },
      id_program_studi: { type: "string", format: "uuid" },
      id_jenis_aktivitas_mahasiswa: { type: "number", minimum: 1 },
      minimal_sks_lulus: { type: ["integer", "null"], minimum: 0, maximum: 999 },
   },
   additionalProperties: false,
};

export const submitSchemaDetailTahap = {
   type: "object",
   required: ["id_aturan_proposal", "id_tahap_proposal", "ujian"],
   properties: {
      id_aturan_proposal: { type: "string", format: "uuid" },
      id_tahap_proposal: { type: "string", format: "uuid" },
      ujian: { type: "string", enum: ["IYA", "TIDAK"] },
   },
   additionalProperties: false,
};

export const id_aturan_proposal = {
   type: "object",
   required: ["id_aturan_proposal"],
   properties: {
      id_aturan_proposal: { type: "string", format: "uuid" },
   },
};

export const id_tahap_aturan_proposal = {
   type: "object",
   required: ["id_tahap_aturan_proposal"],
   properties: {
      id_tahap_aturan_proposal: { type: "string", format: "uuid" },
   },
};

export const submitSchemaSyaratProposal = {
   type: "object",
   required: ["id_aturan_proposal", "id_referensi_tugas_akhir", "upload_berkas", "aktif", "id_tahap_aturan_proposal"],
   properties: {
      id_aturan_proposal: { type: "string", format: "uuid" },
      id_referensi_tugas_akhir: { type: "string", format: "uuid" },
      id_tahap_aturan_proposal: { type: "string", format: "uuid" },
      keterangan: { type: ["string", "null"] },
      upload_berkas: { type: "string", enum: ["IYA", "TIDAK"] },
      jumlah_dokumen: { type: "number", minimum: 0 },
      aktif: { type: "string", enum: ["IYA", "TIDAK"] },
   },
   if: {
      properties: {
         upload_berkas: {
            const: "IYA",
         },
      },
   },
   then: {
      required: ["jumlah_dokumen"],
      properties: {
         jumlah_dokumen: {
            type: "number",
            minimum: 1,
         },
      },
   },
   additionalProperties: false,
};
