export const submitSchema = {
   type: "object",
   required: ["judul", "pengumuman", "aktif", "prioritas"],
   properties: {
      id_fakultas: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
      id_program_studi: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
      // Pola "\\S" (cari satu karakter non-spasi) linear; ".*\\S.*" bisa backtracking kuadratik
      // dan skema ini dievaluasi sebelum hook autentikasi preHandler.
      judul: { type: "string", minLength: 1, maxLength: 500, pattern: "\\S" },
      pengumuman: { type: "string", minLength: 1, maxLength: 100000, pattern: "\\S" },
      link_file: { type: ["string", "null"], format: "uri" },
      aktif: { type: "string", enum: ["IYA", "TIDAK"] },
      prioritas: { type: "string", enum: ["IYA", "TIDAK"] },
   },
   additionalProperties: false,
};
