import { DAFTAR_IZIN, type Izin } from "../../../lib/api-kunci";

export interface AplikasiInternalBody {
   nama: string;
   penanggung_jawab: string;
   izin: Izin[];
   batas_per_menit: number;
}

export const payloadAplikasiInternal = {
   type: "object",
   required: ["nama", "penanggung_jawab", "izin", "batas_per_menit"],
   properties: {
      nama: { type: "string", minLength: 1, maxLength: 100 },
      penanggung_jawab: { type: "string", minLength: 1, maxLength: 150 },
      izin: { type: "array", minItems: 1, uniqueItems: true, items: { type: "string", enum: DAFTAR_IZIN } },
      batas_per_menit: { type: "integer", minimum: 1, maximum: 6000 },
   },
   additionalProperties: false,
};

export const payloadStatus = {
   type: "object",
   required: ["aktif"],
   properties: { aktif: { type: "string", enum: ["IYA", "TIDAK"] } },
   additionalProperties: false,
};

export interface KunciBody {
   kedaluwarsa_pada?: string;
   tanpa_batas?: boolean;
}

// Tanpa batas waktu harus diminta terang-terangan; tanggal yang kosong tetap ditolak.
export const payloadKunci = {
   type: "object",
   properties: { kedaluwarsa_pada: { type: "string", format: "date" }, tanpa_batas: { type: "boolean" } },
   if: { type: "object", required: ["tanpa_batas"], properties: { tanpa_batas: { const: true } } },
   then: {},
   else: { required: ["kedaluwarsa_pada"] },
   additionalProperties: false,
};

const uuid = { type: "string", format: "uuid" };

export const paramsId = { type: "object", required: ["id"], properties: { id: uuid } };

export const paramsKunci = { type: "object", required: ["id", "id_kunci"], properties: { id: uuid, id_kunci: uuid } };

export const responsKunciBaru = {
   type: "object",
   properties: {
      success: { type: "boolean" },
      message: { type: "string" },
      data: {
         type: "object",
         properties: { kunci: { type: "string" }, awalan: { type: "string" }, kedaluwarsa_pada: { type: ["string", "null"] } },
      },
   },
};
