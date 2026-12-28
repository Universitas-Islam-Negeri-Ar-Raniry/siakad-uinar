import { paginationQuerySchema } from "../../common/schema";
import { iya_tidak } from "../../../types/iya_tidak";

// Frontend mengirim string kosong saat filter belum dipilih.
const uuidAtauKosong = { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] };

export const queryPendaftarOds = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
      id_periode_pendaftaran: uuidAtauKosong,
   },
};

const tanggalAtauKosong = { type: "string", anyOf: [{ format: "date" }, { maxLength: 0 }] };
const POLA_UUID = "[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}";

const filterPeminat = {
   search: { type: "string" },
   id_periode_pendaftaran: uuidAtauKosong,
   sudah_dihubungi: { type: "string", enum: [...Object.values(iya_tidak), ""] },
   // Beberapa id dipisah koma.
   id_program_studi: { type: "string", pattern: `^(?:${POLA_UUID}(?:,${POLA_UUID})*)?$` },
   status_akun: { type: "string", enum: ["BELUM_BAYAR", "BELUM_AKTIF", ""] },
   tanggal_dari: tanggalAtauKosong,
   tanggal_sampai: tanggalAtauKosong,
};

export const queryPeminat = { ...paginationQuerySchema, properties: { ...paginationQuerySchema.properties, ...filterPeminat } };

export const queryEksporPeminat = { type: "object", properties: filterPeminat };

export const queryRingkasan = { type: "object", properties: { id_periode_pendaftaran: uuidAtauKosong } };

export const paramsIdPendaftar = {
   type: "object",
   required: ["id_pendaftar"],
   properties: { id_pendaftar: { type: "string", format: "uuid" } },
   additionalProperties: false,
};

export const payloadDihubungi = {
   type: "object",
   required: ["sudah_dihubungi"],
   additionalProperties: false,
   properties: { sudah_dihubungi: { type: "string", enum: Object.values(iya_tidak) } },
};

export const queryPendaftarOdsVerifikasi = {
   ...queryPendaftarOds,
   properties: {
      ...queryPendaftarOds.properties,
      verifikasi: { type: "string", enum: ["SUDAH", "BELUM", ""] },
   },
};
