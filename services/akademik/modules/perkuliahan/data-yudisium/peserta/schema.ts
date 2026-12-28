import { querystring } from "../../../../common/querystring";

export interface FilterParams extends querystring {
   take: number;
   skip: number;
   id_periode_yudisium?: string;
}

export const search = {
   type: "object",
   required: ["search"],
   properties: {
      search: { type: "string", minLength: 1 },
   },
};

export const payloadPesertaYudisium = {
   type: "object",
   required: ["id_riwayat_pendidikan", "id_periode_yudisium", "ipk"],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      id_periode_yudisium: { type: "string", format: "uuid" },
      tanggal_keluar: {
         anyOf: [{ type: "string", format: "date" }, { type: "null" }],
      },
      tanggal_sk_yudisium: {
         anyOf: [{ type: "string", format: "date" }, { type: "null" }],
      },
      nomor_sk_yudisium: { type: ["string", "null"] },
      tanggal_ijazah: {
         anyOf: [{ type: "string", format: "date" }, { type: "null" }],
      },
      nomor_ijazah_pt: { type: ["string", "null"] },
      tanggal_transkrip: {
         anyOf: [{ type: "string", format: "date" }, { type: "null" }],
      },
      nomor_transkrip: { type: ["string", "null"] },
      nomor_skpi: { type: ["string", "null"] },
      tanggal_skpi: {
         anyOf: [{ type: "string", format: "date" }, { type: "null" }],
      },
      nomor_ijazah_nasional: { type: ["string", "null"] },
      nirl: { type: ["string", "null"] },
      ipk: { type: "number", minimum: 1 },
   },
   additionalProperties: false,
};

export const id_peserta_yudisium = {
   type: "object",
   required: ["id_peserta_yudisium"],
   properties: {
      id_peserta_yudisium: { type: "string", format: "uuid" },
   },
};
