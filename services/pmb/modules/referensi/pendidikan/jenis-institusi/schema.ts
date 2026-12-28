import { paginationQuerySchema } from "../../../../common/schema";

export const payloadJenisInstitusi = {
   type: "object",
   required: ["nama", "id_jenjang_pend"],
   properties: {
      nama: { type: "string", minLength: 1 },
      id_jenjang_pend: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const id_jenis_institusi = {
   type: "object",
   required: ["id_jenis_institusi"],
   properties: {
      id_jenis_institusi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryJenisInstitusi = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
