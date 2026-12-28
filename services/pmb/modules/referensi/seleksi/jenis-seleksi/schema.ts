const iyaTidak = { type: "string", enum: ["IYA", "TIDAK"] };

export const payloadJenisSeleksi = {
   type: "object",
   required: ["kode", "nama", "kelulusan", "wajib_mengikuti", "menggunakan_ruangan", "bebas_tes", "cbt", "upload_berkas"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      kelulusan: { type: "string", enum: ["nilai", "langsung", "kelengkapan"] },
      wajib_mengikuti: iyaTidak,
      menggunakan_ruangan: iyaTidak,
      bebas_tes: iyaTidak,
      cbt: iyaTidak,
      upload_berkas: iyaTidak,
   },
   additionalProperties: false,
};

export const id_jenis_seleksi = {
   type: "object",
   required: ["id_jenis_seleksi"],
   properties: {
      id_jenis_seleksi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
