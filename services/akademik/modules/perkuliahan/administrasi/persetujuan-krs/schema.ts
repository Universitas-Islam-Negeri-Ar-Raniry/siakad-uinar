export const filterKrs = {
   type: "object",
   properties: {
      search: { type: "string", maxLength: 255 },
      id_prodi: { type: "string", pattern: "^([0-9a-fA-F-]{36})?$" },
      angkatan: { type: "string", pattern: "^([0-9]{4})?$" },
      status: { type: "string", enum: ["", "DRAFT", "PENGAJUAN", "DISETUJUI"] },
   },
};

export const id_krs = {
   type: "object",
   required: ["id_krs"],
   properties: {
      id_krs: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const setujuiKrs = {
   type: "object",
   required: ["id_krs"],
   properties: {
      id_krs: { type: "array", minItems: 1, maxItems: 200, items: { type: "string", format: "uuid" } },
   },
   additionalProperties: false,
};

export const kembalikanKrs = {
   type: "object",
   required: ["status_awal"],
   properties: {
      // Status yang dilihat operator; KRS yang statusnya sudah berubah tidak ikut dikembalikan.
      status_awal: { type: "string", enum: ["PENGAJUAN", "DISETUJUI"] },
      catatan: { type: ["string", "null"], maxLength: 2000 },
   },
   additionalProperties: false,
};
