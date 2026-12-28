export const id_program_studi = {
   type: "object",
   required: ["id_program_studi"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadSettingsSKPI = {
   type: "object",
   required: ["info_skpi", "skpi_kemampuan_kerja", "skpi_kkni", "skpi_penguasaan", "skpi_sikap"],
   properties: {
      info_skpi: {
         type: "object",
         required: [
            "id_tingkat_pend_lanjutan",
            "syarat_penerimaan",
            "syarat_penerimaan_en",
            "lama_studi",
            "jenis_pendidikan",
            "jenis_pendidikan_en",
            "jenis_pendidikan_lanjut",
            "jenis_pendidikan_lanjut_en",
            "bahasa_pengantar",
         ],
         properties: {
            format_nomor: { type: ["string", "null"] },
            id_tingkat_pend_lanjutan: { type: "string", format: "uuid" },
            syarat_penerimaan: { type: "string", minLength: 1 },
            syarat_penerimaan_en: { type: "string", minLength: 1 },
            lama_studi: { type: "string", minLength: 1 },
            jenis_pendidikan: { type: "string", minLength: 1 },
            jenis_pendidikan_en: { type: "string", minLength: 1 },
            jenis_pendidikan_lanjut: { type: "string", minLength: 1 },
            jenis_pendidikan_lanjut_en: { type: "string", minLength: 1 },
            level_kkni: { type: ["string", "null"] },
            status_profesi: { type: ["string", "null"] },
            bahasa_pengantar: { type: "string", minLength: 1 },
            bahasa_pengantar_en: { type: ["string", "null"] },
         },
         additionalProperties: false,
      },
      skpi_kemampuan_kerja: {
         type: "object",
         required: ["kemampuan"],
         properties: {
            kemampuan: { type: "string", minLength: 1 },
            kemampuan_en: { type: ["string", "null"] },
         },
         additionalProperties: false,
      },
      skpi_kkni: {
         type: "object",
         required: ["pendahuluan", "pendahuluan_en", "info_kkni", "info_kkni_en"],
         properties: {
            pendahuluan: { type: "string", minLength: 1 },
            pendahuluan_en: { type: "string", minLength: 1 },
            info_kkni: { type: "string", minLength: 1 },
            info_kkni_en: { type: "string", minLength: 1 },
         },
         additionalProperties: false,
      },
      skpi_penguasaan: {
         type: "object",
         required: ["penguasaan"],
         properties: {
            penguasaan: { type: "string", minLength: 1 },
            penguasaan_en: { type: ["string", "null"] },
         },
         additionalProperties: false,
      },
      skpi_sikap: {
         type: "object",
         required: ["sikap"],
         properties: {
            sikap: { type: "string", minLength: 1 },
            sikap_en: { type: ["string", "null"] },
         },
         additionalProperties: false,
      },
   },
   additionalProperties: false,
};
