export const payloadKonfigurasi = {
   type: "object",
   required: ["konfigurasi", "buka_sp"],
   properties: {
      buka_sp: { type: "string", enum: ["IYA", "TIDAK"] },
      tarif: { anyOf: [{ type: "number", minimum: 10000 }, { type: "null" }] },
      id_sistem_kuliah: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
      konfigurasi: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id", "nama", "program_studi", "checked"],
            properties: {
               id: { type: "integer", minimum: 1 },
               nama: { type: "string", minLength: 1 },
               checked: { type: "boolean" },
               program_studi: {
                  type: "array",
                  minItems: 1,
                  items: {
                     type: "object",
                     required: ["id", "nama", "checked"],
                     properties: {
                        id: { type: "string", format: "uuid" },
                        nama: { type: "string", minLength: 1 },
                        checked: { type: "boolean" },
                     },
                     additionalProperties: false,
                  },
               },
            },
            additionalProperties: false,
         },
      },
   },
   allOf: [
      {
         if: {
            properties: {
               buka_sp: { const: "IYA" },
            },
            required: ["buka_sp"],
         },
         then: {
            required: ["tarif", "id_sistem_kuliah"],
            properties: {
               tarif: { type: "number", minimum: 10000 },
               id_sistem_kuliah: { type: "string", format: "uuid" },
            },
         },
      },
   ],
   additionalProperties: false,
};

export type KonfigurasiPayload = {
   id: number;
   nama: string;
   program_studi: {
      id: string;
      nama: string;
      checked: boolean;
   }[];
   checked: boolean;
};
