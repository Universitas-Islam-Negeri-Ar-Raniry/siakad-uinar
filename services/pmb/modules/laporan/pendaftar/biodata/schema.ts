import { paginationQuerySchema } from "../../../../common/schema";
import { STATUS_LAPORAN } from "./aturan";

// Frontend mengirim string kosong saat filter belum dipilih.
const uuidAtauKosong = { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] };
const angkaAtauKosong = { anyOf: [{ type: "integer" }, { type: "string", maxLength: 0 }] };
const tanggalAtauKosong = { type: "string", anyOf: [{ format: "date" }, { maxLength: 0 }] };

const filterBiodata = {
   id_periode: angkaAtauKosong,
   id_jalur_pendaftaran: angkaAtauKosong,
   id_gelombang: uuidAtauKosong,
   id_sistem_kuliah: uuidAtauKosong,
   status: { type: "string", enum: [...STATUS_LAPORAN, ""] },
   id_jenis_seleksi: uuidAtauKosong,
   id_program_studi: uuidAtauKosong,
   tanggal_awal: tanggalAtauKosong,
   tanggal_akhir: tanggalAtauKosong,
};

export const queryBiodata = { ...paginationQuerySchema, properties: { ...paginationQuerySchema.properties, ...filterBiodata } };

// `kolom`: kunci kolom dipisah koma; kosong = kolom bawaan.
export const queryEksporBiodata = { type: "object", properties: { ...filterBiodata, kolom: { type: "string", maxLength: 4000, pattern: "^(?:[a-z_]+(?:,[a-z_]+)*)?$" } } };
