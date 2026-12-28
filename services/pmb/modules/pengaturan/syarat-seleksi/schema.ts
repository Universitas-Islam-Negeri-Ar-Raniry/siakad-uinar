import { paginationQuerySchema } from "../../../common/schema";
import { iya_tidak } from "../../../../types/iya_tidak";

export { id_syarat_pendaftaran } from "../periode-pendaftaran/schema";

/** Frontend mengirim string kosong saat filter belum dipilih. */
const uuidAtauKosong = { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] };

export const querySyaratSeleksi = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
      id_periode_pendaftaran: uuidAtauKosong,
      id_jenis_syarat_seleksi: uuidAtauKosong,
      wajib: { type: "string", enum: [...Object.values(iya_tidak), ""] },
   },
};

/**
 * Hanya status wajib yang bisa diubah di sini; periode, jenis syarat, dan syarat seleksi tetap,
 * agar berkas pendaftar yang sudah diunggah tidak berpindah syarat.
 */
export const payloadWajibSyaratSeleksi = {
   type: "object",
   required: ["wajib"],
   properties: {
      wajib: { type: "string", enum: Object.values(iya_tidak) },
   },
   additionalProperties: false,
};
