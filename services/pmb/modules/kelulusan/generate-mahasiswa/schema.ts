import { paginationQuerySchema } from "../../../common/schema";
import { STATUS_GENERATE } from "./aturan";

const uuid = { type: "string", format: "uuid" } as const;
const idProgramStudi = { type: "string", format: "uuid" } as const;

/** Filter cakupan opsional; frontend mengirim string kosong saat belum dipilih. */
export const queryRingkasan = {
   type: "object",
   properties: {
      id_periode_pendaftaran: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
      id_program_studi: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
   },
};

export const queryGenerate = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      ...queryRingkasan.properties,
      search: { type: "string" },
      status: { type: "string", enum: [...STATUS_GENERATE, ""] },
   },
};

/** Tanpa `id_pendaftar`: semua pendaftar yang siap pada cakupan itu. */
export const bodyGenerate = {
   type: "object",
   required: ["id_periode_pendaftaran", "id_program_studi", "id_tahun_kurikulum"],
   additionalProperties: false,
   properties: {
      id_periode_pendaftaran: uuid,
      id_program_studi: idProgramStudi,
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      id_pendaftar: { type: "array", minItems: 1, maxItems: 500, items: uuid },
   },
};
