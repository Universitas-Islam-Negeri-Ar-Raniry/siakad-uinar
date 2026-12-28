import { paginationQuerySchema } from "../../../../common/schema";

const optionalString = (maxLength?: number) => ({
   type: ["string", "null"],
   ...(maxLength ? { maxLength } : {}),
});

export const payloadSekolah = {
   type: "object",
   required: ["npsn", "id_kecamatan", "nama"],
   properties: {
      npsn: { type: "string", minLength: 1 },
      id_kecamatan: { type: "string", minLength: 1, maxLength: 8 },
      id_jenis_sekolah: {
         anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }],
      },
      nama: { type: "string", minLength: 1 },
      alamat: optionalString(),
      rt: optionalString(2),
      rw: optionalString(2),
      kode_pos: { type: ["integer", "null"], minimum: 0, maximum: 99999 },
      telepon: optionalString(),
      email: {
         anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "email" }],
      },
      website: optionalString(),
      akreditasi: { type: ["string", "null"], enum: ["A", "B", "C", "", null] },
   },
   additionalProperties: false,
};

export const id_sekolah = {
   type: "object",
   required: ["id_sekolah"],
   properties: {
      id_sekolah: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryCariKecamatan = {
   type: "object",
   required: ["query"],
   properties: {
      query: { type: "string", minLength: 3 },
   },
};

export const querySekolah = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};
