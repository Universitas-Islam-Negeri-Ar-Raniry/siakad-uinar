export const id_periode = {
   type: "object",
   required: ["id_periode"],
   properties: {
      id_periode: { type: "number", minimum: 1 },
   },
};

export const periode_masuk = {
   type: "object",
   properties: {
      periode_masuk: { type: ["number", "null"] },
   },
};

export const id_program_studi = {
   type: "object",
   properties: {
      id_program_studi: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
   },
};
