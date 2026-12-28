import { paginationQuerySchema } from "../../../../common/schema";

export const queryKomposisiSeleksi = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};

export const payloadKomposisiSeleksi = {
   type: "object",
   required: ["kode", "nama"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_komposisi_seleksi = {
   type: "object",
   required: ["id_komposisi_seleksi"],
   properties: {
      id_komposisi_seleksi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
