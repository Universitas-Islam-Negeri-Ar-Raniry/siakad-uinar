import { paginationQuerySchema } from "../../../../common/schema";

export const payloadPenghasilan = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_penghasilan = {
   type: "object",
   required: ["id_penghasilan"],
   properties: {
      id_penghasilan: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const queryPenghasilan = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
