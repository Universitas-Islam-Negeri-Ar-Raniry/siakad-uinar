import { paginationQuerySchema } from "../../../common/schema";

/** Frontend mengirim string kosong saat filter belum dipilih. */
const uuidAtauKosong = { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] } as const;

/** Cakupan untuk ringkasan (tanpa cari). */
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
   properties: { ...queryRingkasan.properties, search: { type: "string" } },
};

export const queryNilai = {
   ...paginationQuerySchema,
   additionalProperties: false,
   properties: { ...paginationQuerySchema.properties, ...queryFilter.properties },
};
