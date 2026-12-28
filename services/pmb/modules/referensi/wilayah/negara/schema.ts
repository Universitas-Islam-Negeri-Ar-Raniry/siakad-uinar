import { paginationQuerySchema } from "../../../../common/schema";

export const payloadNegara = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_negara = {
   type: "object",
   required: ["id_negara"],
   properties: {
      id_negara: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const queryNegara = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
