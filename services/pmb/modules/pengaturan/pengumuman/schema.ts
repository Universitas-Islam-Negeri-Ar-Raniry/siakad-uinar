export const payloadPengumumanPmb = {
   type: "object",
   required: ["judul", "ringkasan", "isi", "tanggal_terbit", "status"],
   properties: {
      judul: { type: "string", minLength: 1, maxLength: 255 },
      ringkasan: { type: "string", minLength: 1 },
      isi: { type: "string", minLength: 1 },
      tanggal_terbit: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
      status: { type: "string", enum: ["DRAF", "TERBIT"] },
   },
   additionalProperties: false,
};

export const idPengumumanPmb = {
   type: "object",
   required: ["id"],
   properties: { id: { type: "string", format: "uuid" } },
   additionalProperties: false,
};
