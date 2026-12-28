import { paginationQuerySchema } from "../../../common/schema";
import { STATUS_DAFTAR_ULANG } from "../../daftar-ulang/aturan";

const uuid = { type: "string", format: "uuid" } as const;
/** Frontend mengirim string kosong saat filter belum dipilih. */
const uuidAtauKosong = { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] } as const;

/** Cakupan untuk ringkasan (tanpa status dan cari). */
export const queryRingkasan = {
   type: "object",
   properties: {
      id_periode_pendaftaran: uuidAtauKosong,
      id_jenis_program: uuidAtauKosong,
      id_program_studi: uuidAtauKosong,
   },
};

/** Semua filter tanpa paging, untuk ekspor. */
export const queryFilter = {
   type: "object",
   properties: {
      ...queryRingkasan.properties,
      status: { type: "string", enum: [...STATUS_DAFTAR_ULANG, ""] },
      search: { type: "string" },
   },
};

export const queryRegistrasi = {
   ...paginationQuerySchema,
   properties: { ...paginationQuerySchema.properties, ...queryFilter.properties },
};

export const paramsPendaftar = { type: "object", required: ["id_pendaftar"], properties: { id_pendaftar: uuid } };

export const paramsSyarat = {
   type: "object",
   required: ["id_pendaftar", "id_syarat_pendaftaran"],
   properties: { id_pendaftar: uuid, id_syarat_pendaftaran: uuid },
};

export const bodyLunas = {
   type: "object",
   required: ["id_pendaftar", "catatan_pembayaran"],
   additionalProperties: false,
   properties: {
      id_pendaftar: { type: "array", minItems: 1, maxItems: 500, uniqueItems: true, items: uuid },
      catatan_pembayaran: { type: "string", minLength: 1, maxLength: 500 },
   },
};
