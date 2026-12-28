export const schemaBody = {
   type: "object",
   properties: {
      nama: { type: "string", minLength: 1 },
      nama_singkat: { type: "string", minLength: 1 },
      jenis: {
         type: ["string", "null"],
         enum: ["Kuliah", "UTS", "UAS", null],
      },
      masuk_persentase_presensi: { type: "string", enum: ["IYA", "TIDAK"] },
      termasuk_ujian: { type: "string", enum: ["IYA", "TIDAK"] },
   },
   required: ["nama", "nama_singkat", "masuk_persentase_presensi", "termasuk_ujian"],
   additionalProperties: false,
};
