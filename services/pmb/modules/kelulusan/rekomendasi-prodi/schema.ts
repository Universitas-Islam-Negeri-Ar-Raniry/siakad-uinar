import { paginationQuerySchema } from "../../../common/schema";
import { STATUS_REKOMENDASI } from "./aturan";

const uuid = { type: "string", format: "uuid" } as const;
/** Frontend mengirim string kosong saat filter belum dipilih. */
const uuidAtauKosong = { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] } as const;

/** Lingkup opsional: tanpa periode atau jenis program, semua jenis program yang cocok digabung. */
export const queryRingkasan = {
   type: "object",
   properties: { id_periode_pendaftaran: uuidAtauKosong, id_jenis_program: uuidAtauKosong },
};

export const queryDaftar = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      ...queryRingkasan.properties,
      id_program_studi: uuidAtauKosong,
      status: { type: "string", enum: [...STATUS_REKOMENDASI, ""] },
      search: { type: "string" },
   },
};

export const paramsPendaftar = { type: "object", required: ["id_pendaftar"], properties: { id_pendaftar: uuid } };

export const bodySimpan = {
   type: "object",
   required: ["id_program_studi"],
   additionalProperties: false,
   properties: { id_program_studi: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] } },
};

export const bodyTerapkan = {
   type: "object",
   required: ["id_periode_pendaftaran", "id_jenis_program", "timpa"],
   additionalProperties: false,
   properties: { id_periode_pendaftaran: uuid, id_jenis_program: uuid, timpa: { type: "boolean" } },
};
