import { paginationQuerySchema } from "../../../../common/schema";

export const payloadKecamatan = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_kecamatan = {
   type: "object",
   required: ["id_kecamatan"],
   properties: {
      id_kecamatan: { type: "string", minLength: 1, maxLength: 8 },
   },
   additionalProperties: false,
};

export const queryKecamatan = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
