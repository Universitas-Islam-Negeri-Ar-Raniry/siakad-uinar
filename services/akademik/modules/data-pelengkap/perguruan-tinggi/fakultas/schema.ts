export const schemaBody = {
   type: "object",
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      nama_en: { type: "string", minLength: 1 },
      nama_singkat: { type: "string", minLength: 1 },
      alamat: { type: ["string", "null"] },
      telepon: { type: ["string", "null"] },
      visi: { type: ["string", "null"] },
      misi: { type: ["string", "null"] },
      pejabat: {
         type: "object",
         properties: {
            dekan: {
               type: "object",
               properties: { value: { type: ["string", "null"] }, label: { type: ["string", "null"] } },
            },
            wakil_dekan_1: {
               type: "object",
               properties: { value: { type: ["string", "null"] }, label: { type: ["string", "null"] } },
            },
            wakil_dekan_2: {
               type: "object",
               properties: { value: { type: ["string", "null"] }, label: { type: ["string", "null"] } },
            },
            wakil_dekan_3: {
               type: "object",
               properties: { value: { type: ["string", "null"] }, label: { type: ["string", "null"] } },
            },
            wakil_dekan_4: {
               type: "object",
               properties: { value: { type: ["string", "null"] }, label: { type: ["string", "null"] } },
            },
         },
      },
   },
   required: ["kode", "nama", "nama_en", "nama_singkat"],
   additionalProperties: false,
};
