import { paginationQuerySchema } from "../../../../common/schema";

export const payloadPerguruanTinggi = {
   type: "object",
   required: ["nama"],
   properties: {
      kode: { type: ["string", "null"] },
      nama: { type: "string", minLength: 1 },
      nama_singkat: { type: ["string", "null"] },
   },
   additionalProperties: false,
};

export const id_perguruan_tinggi = {
   type: "object",
   required: ["id_perguruan_tinggi"],
   properties: {
      id_perguruan_tinggi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryPerguruanTinggi = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
