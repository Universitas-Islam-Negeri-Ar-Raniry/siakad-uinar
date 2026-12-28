import { paginationQuerySchema } from "../../../common/schema";
import { STATUS_PENGISIAN } from "./aturan";

/** Frontend mengirim string kosong saat filter belum dipilih. */
const uuidAtauKosong = { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] } as const;

/** Cakupan ringkasan: tanpa status dan cari, agar kartu menunjukkan sebaran semua status. */
export const queryRingkasan = {
   type: "object",
   additionalProperties: false,
   properties: {
      id_periode_pendaftaran: uuidAtauKosong,
      id_jenis_program_periode_pendaftaran: uuidAtauKosong,
      id_jenis_seleksi: uuidAtauKosong,
   },
};

export const queryPengisian = {
   ...paginationQuerySchema,
   additionalProperties: false,
   properties: {
      ...paginationQuerySchema.properties,
      ...queryRingkasan.properties,
      status: { type: "string", enum: [...STATUS_PENGISIAN, ""] },
      search: { type: "string", maxLength: 100 },
   },
};
