import { paginationQuerySchema } from "../../../../common/schema";

export const querySyaratSeleksi = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};

export const payloadSyaratSeleksi = {
   type: "object",
   required: ["kode", "nama", "poin", "tipe_syarat"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      poin: { type: "number", minimum: 0 },
      tipe_syarat: { type: "string", enum: ["upload_berkas", "link"] },
      id_kelompok_syarat: { type: ["string", "null"], format: "uuid" },
      detail: {
         type: "array",
         default: [],
         items: {
            type: "object",
            required: ["nama", "poin"],
            properties: {
               id: { type: "string", format: "uuid" },
               nama: { type: "string", minLength: 1 },
               poin: { type: "number", minimum: 0 },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_syarat_seleksi = {
   type: "object",
   required: ["id_syarat_seleksi"],
   properties: {
      id_syarat_seleksi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
