import { paginationQuerySchema } from "../../../../common/schema";

export const payloadKabKota = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_kab_kota = {
   type: "object",
   required: ["id_kab_kota"],
   properties: {
      id_kab_kota: { type: "string", minLength: 1, maxLength: 8 },
   },
   additionalProperties: false,
};

export const queryKabKota = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
