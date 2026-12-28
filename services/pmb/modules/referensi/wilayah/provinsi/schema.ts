import { paginationQuerySchema } from "../../../../common/schema";

export const payloadProvinsi = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_provinsi = {
   type: "object",
   required: ["id_provinsi"],
   properties: {
      id_provinsi: { type: "string", minLength: 1, maxLength: 8 },
   },
   additionalProperties: false,
};

export const queryProvinsi = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
