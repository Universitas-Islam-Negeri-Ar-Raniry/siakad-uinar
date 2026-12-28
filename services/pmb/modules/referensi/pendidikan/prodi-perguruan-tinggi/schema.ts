import { paginationQuerySchema } from "../../../../common/schema";

export const payloadProdiPerguruanTinggi = {
   type: "object",
   required: ["nama_program_studi"],
   properties: {
      kode_program_studi: { type: ["string", "null"] },
      nama_program_studi: { type: "string", minLength: 1 },
      status: { type: ["string", "null"] },
      id_jenjang_pendidikan: { type: ["integer", "null"], minimum: 1 },
   },
   additionalProperties: false,
};

export const id_prodi = {
   type: "object",
   required: ["id_prodi"],
   properties: {
      id_prodi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryProdiPerguruanTinggi = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
