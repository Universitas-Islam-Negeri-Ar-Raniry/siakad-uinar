/** Querystring bersama semua endpoint tab dashboard. */
export const queryLingkup = {
   type: "object",
   properties: {
      id_periode: { type: "integer" },
      id_gelombang: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
      id_jalur_pendaftaran: { anyOf: [{ type: "integer" }, { type: "string", maxLength: 0 }] },
   },
} as const;

/** `data` bisa null (belum ada periode akademik), jadi tidak memakai `responseSuccess` yang mewajibkan objek. */
export const responseTab = {
   type: "object",
   required: ["success", "data"],
   properties: {
      success: { type: "boolean" },
      data: { type: ["object", "null"], additionalProperties: true },
   },
} as const;
