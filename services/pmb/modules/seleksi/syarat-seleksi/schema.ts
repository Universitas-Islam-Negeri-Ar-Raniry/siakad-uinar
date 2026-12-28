import { paginationQuerySchema } from "../../../common/schema";
import { STATUS_VERIFIKASI_PENDAFTAR } from "../../pendaftar/verifikasi-berkas";

/** Frontend mengirim string kosong saat filter belum dipilih. */
const uuidAtauKosong = { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] } as const;

/** Cakupan ringkasan: tanpa status dan cari, agar kartu menunjukkan sebaran semua status. */
export const queryRingkasan = {
   type: "object",
   additionalProperties: false,
   properties: {
      id_periode_pendaftaran: uuidAtauKosong,
      id_jenis_program: uuidAtauKosong,
   },
};

/** Semua filter tanpa paging, untuk ekspor. */
export const queryFilter = {
   type: "object",
   additionalProperties: false,
   properties: {
      ...queryRingkasan.properties,
      status: { type: "string", enum: [...STATUS_VERIFIKASI_PENDAFTAR, ""] },
      search: { type: "string" },
   },
};

export const querySyarat = {
   ...paginationQuerySchema,
   additionalProperties: false,
   properties: { ...paginationQuerySchema.properties, ...queryFilter.properties },
};
