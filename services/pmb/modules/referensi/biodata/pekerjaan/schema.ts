import { paginationQuerySchema } from "../../../../common/schema";

export const payloadPekerjaan = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_pekerjaan = {
   type: "object",
   required: ["id_pekerjaan"],
   properties: {
      id_pekerjaan: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const queryPekerjaan = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
