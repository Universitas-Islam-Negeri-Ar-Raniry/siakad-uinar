import { paginationQuerySchema } from "../../../../common/schema";

export const payloadRuang = {
   type: "object",
   required: ["kode", "kapasitas"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: ["string", "null"] },
      id_fakultas: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
      id_program_studi: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
      kapasitas: { type: "number", minimum: 0 },
      keterangan: { type: ["string", "null"] },
   },
   additionalProperties: false,
};

export const id_ruang = {
   type: "object",
   required: ["id_ruang"],
   properties: {
      id_ruang: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryRuang = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
