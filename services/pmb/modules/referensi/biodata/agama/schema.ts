import { paginationQuerySchema } from "../../../../common/schema";

export const payloadAgama = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_agama = {
   type: "object",
   required: ["id_agama"],
   properties: {
      id_agama: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const queryAgama = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
