export const payloadJenisProgram = {
   type: "object",
   required: ["kode", "nama"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      ipc: { type: "string", enum: ["IYA", "TIDAK"] },
   },
   additionalProperties: false,
};

export const id_jenis_program = {
   type: "object",
   required: ["id_jenis_program"],
   properties: {
      id_jenis_program: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
