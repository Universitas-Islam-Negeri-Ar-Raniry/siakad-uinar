export const payloadPengguna = {
   type: "object",
   required: ["username", "role_akses"],
   properties: {
      username: { type: "string", minLength: 1 },
      role_akses: { type: "string", enum: ["super_admin", "operator", "dosen", "mahasiswa"] },
      pengguna_module_akses: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id", "checked"],
            properties: {
               id: { type: "string", minLength: 1 },
               checked: { type: "boolean" },
            },
            additionalProperties: false,
         },
      },
      pengguna_program_studi: {
         type: "array",
         items: { type: "string", format: "uuid" },
      },
   },
   anyOf: [
      {
         if: {
            type: "object",
            required: ["role_akses"],
            properties: {
               role_akses: { enum: ["super_admin", "operator"] },
            },
         },
         then: {
            required: ["pengguna_module_akses"],
            properties: {
               pengguna_module_akses: {
                  type: "array",
                  contains: {
                     type: "object",
                     required: ["checked"],
                     properties: {
                        checked: { const: true },
                     },
                  },
               },
            },
         },
      },
   ],
   additionalProperties: false,
};

export const username = {
   type: "object",
   required: ["username"],
   properties: {
      username: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};
