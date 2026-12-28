import { paginationQuerySchema } from "../../../common/schema";
import { iya_tidak } from "../../../../types/iya_tidak";
import { ITEM_KELENGKAPAN, STATUS_KELENGKAPAN } from "./aturan";

/** Frontend mengirim string kosong saat filter belum dipilih. */
const uuidAtauKosong = { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] } as const;

/** Cakupan ringkasan: hanya periode dan jenis program, agar kartu menunjukkan sebaran semua status. */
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
      status: { type: "string", enum: [...STATUS_KELENGKAPAN, ""] },
      kurang: { type: "string", enum: [...ITEM_KELENGKAPAN, ""] },
      sudah_dihubungi: { type: "string", enum: [...Object.values(iya_tidak), ""] },
      search: { type: "string", maxLength: 100 },
   },
};

export const queryKelengkapan = {
   ...paginationQuerySchema,
   additionalProperties: false,
   properties: { ...paginationQuerySchema.properties, ...queryFilter.properties },
};

export const paramsPendaftar = {
   type: "object",
   required: ["id_pendaftar"],
   properties: { id_pendaftar: { type: "string", format: "uuid" } },
};

export const bodyDihubungi = {
   type: "object",
   additionalProperties: false,
   required: ["sudah_dihubungi"],
   properties: { sudah_dihubungi: { type: "string", enum: Object.values(iya_tidak) } },
};
