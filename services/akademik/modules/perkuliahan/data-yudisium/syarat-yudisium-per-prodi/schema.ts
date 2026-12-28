export interface FilterParams {
   take: number;
   skip: number;
   search?: string;
}

export const syaratYudisiumPerProdiPayload = {
   type: "object",
   required: ["syarat", "id_periode", "level"],
   properties: {
      id_periode: { type: "number", minimum: 5 },
      level: { type: "string", enum: ["universitas", "fakultas", "program_studi"] },
      syarat: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_syarat_yudisium", "upload_berkas", "wajib"],
            properties: {
               id_syarat_yudisium: { type: "string", format: "uuid" },
               upload_berkas: { type: "string", enum: ["IYA", "TIDAK"] },
               wajib: { type: "string", enum: ["IYA", "TIDAK"] },
            },
            additionalProperties: false,
         },
      },
      id_fakultas: { type: "string", format: "uuid" },
      id_program_studi: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
   },
   allOf: [
      {
         if: {
            properties: {
               level: {
                  const: "fakultas",
               },
            },
            required: ["level"],
         },
         then: {
            required: ["id_fakultas"],
            properties: {
               id_fakultas: { type: "string", format: "uuid" },
            },
         },
      },
      {
         if: {
            properties: {
               level: {
                  const: "program_studi",
               },
            },
            required: ["level"],
         },
         then: {
            required: ["id_program_studi"],
            properties: {
               id_program_studi: { type: "string", format: "uuid" },
            },
         },
      },
   ],
   additionalProperties: false,
};

export const id_syarat_yudisium_master = {
   type: "object",
   required: ["id_syarat_yudisium_master"],
   properties: {
      id_syarat_yudisium_master: { type: "string", format: "uuid" },
   },
};
