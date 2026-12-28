import { paginationQuerySchema } from "../../../../common/schema";

export const payloadPemetaanJenjang = {
   type: "object",
   required: ["id_jenjang_pend"],
   properties: {
      id_jenjang_pend: {
         type: "array",
         minItems: 1,
         uniqueItems: true,
         items: { type: "integer", minimum: 0 },
      },
   },
   additionalProperties: false,
};

export const id_tingkat_pend = {
   type: "object",
   required: ["id_tingkat_pend"],
   properties: {
      id_tingkat_pend: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryPemetaanJenjang = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
