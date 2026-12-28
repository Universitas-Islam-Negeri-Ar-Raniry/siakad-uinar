import { paginationQuerySchema } from "../../../../common/schema";
import { jenis_pertanyaan_pmb } from "../../../../../types/jenis_pertanyaan_pmb";
import { iya_tidak } from "../../../../../types/iya_tidak";

export const payloadPertanyaanKuesioner = {
   type: "object",
   required: ["kode", "pertanyaan", "jenis_pertanyaan", "wajib"],
   properties: {
      kode: { type: "string", minLength: 1 },
      pertanyaan: { type: "string", minLength: 1 },
      jenis_pertanyaan: { type: "string", enum: Object.values(jenis_pertanyaan_pmb) },
      poin_pertanyaan: { type: ["number", "null"], minimum: 0 },
      poin_jawaban: { type: ["number", "null"], minimum: 0 },
      wajib: { type: "string", enum: Object.values(iya_tidak) },
   },
   additionalProperties: false,
};

export const id_pertanyaan_kuesioner = {
   type: "object",
   required: ["id_pertanyaan_kuesioner"],
   properties: {
      id_pertanyaan_kuesioner: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryPertanyaanKuesioner = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};

export const payloadPilihanJawaban = {
   type: "object",
   required: ["id_kuesioner_pmb", "kode", "nama"],
   properties: {
      id_kuesioner_pmb: { type: "string", format: "uuid" },
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      poin: { type: ["number", "null"], minimum: 0 },
   },
   additionalProperties: false,
};

export const id_pilihan_jawaban = {
   type: "object",
   required: ["id_pilihan_jawaban"],
   properties: {
      id_pilihan_jawaban: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryPilihanJawaban = {
   type: "object",
   required: ["id_pertanyaan_kuesioner"],
   properties: {
      id_pertanyaan_kuesioner: { type: "string", format: "uuid" },
   },
};
