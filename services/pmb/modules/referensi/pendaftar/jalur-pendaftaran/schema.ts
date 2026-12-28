import { paginationQuerySchema } from "../../../../common/schema";

export const payloadJalurPendaftaran = {
   type: "object",
   required: ["nama", "id_jalur_masuk", "id_jenis_pendaftaran"],
   properties: {
      nama: { type: "string", minLength: 1 },
      id_jalur_masuk: { type: "integer", minimum: 1 },
      id_jenis_pendaftaran: { type: "integer", minimum: 1 },
      keterangan: { type: ["string", "null"] },
   },
   additionalProperties: false,
};

export const id_jalur_pendaftaran = {
   type: "object",
   required: ["id_jalur_pendaftaran"],
   properties: {
      id_jalur_pendaftaran: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const queryJalurPendaftaran = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
