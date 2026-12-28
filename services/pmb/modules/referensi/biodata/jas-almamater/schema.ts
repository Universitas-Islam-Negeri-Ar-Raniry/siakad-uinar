import { paginationQuerySchema } from "../../../../common/schema";

export const payloadJasAlmamater = {
   type: "object",
   required: ["kode", "nama"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_jas_almamater = {
   type: "object",
   required: ["id_jas_almamater"],
   properties: {
      id_jas_almamater: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const queryJasAlmamater = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
