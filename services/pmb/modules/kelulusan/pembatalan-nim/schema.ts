import { paginationQuerySchema } from "../../../common/schema";
import { STATUS_NIM } from "./aturan";

const uuid = { type: "string", format: "uuid" } as const;

export const queryPembatalan = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      // Frontend mengirim string kosong saat filter belum dipilih.
      id_periode_pendaftaran: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
      id_program_studi: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
      status: { type: "string", enum: [...STATUS_NIM, ""] },
      search: { type: "string" },
   },
};

export const paramsPendaftar = { type: "object", required: ["id_pendaftar"], properties: { id_pendaftar: uuid } };

export const bodyBatalkan = {
   type: "object",
   required: ["alasan", "konfirmasi_nim"],
   additionalProperties: false,
   properties: {
      alasan: { type: "string", minLength: 1, maxLength: 500 },
      konfirmasi_nim: { type: "string", minLength: 1, maxLength: 20 },
   },
};
