import { paginationQuerySchema } from "../../../common/schema";

export const queryProgramStudi = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
      // Frontend mengirim string kosong saat filter periode belum dipilih.
      id_periode_pendaftaran: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
   },
};

export const id_program_studi_pendaftaran = {
   type: "object",
   required: ["id_program_studi_pendaftaran"],
   properties: {
      id_program_studi_pendaftaran: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

/** Hanya kuota dan format NIM yang bisa diubah di sini; prodi & jenis program diatur dari detail periode pendaftaran. */
export const payloadProgramStudi = {
   type: "object",
   required: ["prefix_nim", "jumlah_urut_nim"],
   properties: {
      kuota: { type: ["integer", "null"], minimum: 0 },
      prefix_nim: { type: "integer", minimum: 0 },
      jumlah_urut_nim: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};
