import { querystring } from "../../../common/querystring";

export interface FilterParams {
   take: number;
   skip: number;
   search: string;
   id_program_studi: string;
   id_periode: number;
   id_jenis_kegiatan_pendukung?: string;
}

export interface FilterParamsPeserta {
   take: number;
   skip: number;
   id_kegiatan_pendukung: string;
   id_periode: number;
}

export const payloadKegiatanPendukung = {
   type: "object",
   required: ["id_program_studi", "id_periode", "id_jenis_kegiatan_pendukung", "nama"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
      id_periode: { type: "number", minimum: 5 },
      id_jenis_kegiatan_pendukung: { type: "string", format: "uuid" },
      nama: { type: "string", minLength: 1 },
      nama_en: { type: ["string", "null"] },
      kelompok: { type: ["string", "null"] },
      id_instansi: { type: "integer", minimum: 0 },
      tanggal_mulai: {
         anyOf: [
            {
               type: "string",
               format: "date",
            },
            { type: "null" },
         ],
      },
      tanggal_selesai: {
         anyOf: [
            {
               type: "string",
               format: "date",
            },
            { type: "null" },
         ],
      },
      nomor_sk: { type: ["string", "null"] },
      tanggal_sk: {
         anyOf: [
            {
               type: "string",
               format: "date",
            },
            { type: "null" },
         ],
      },
   },
   additionalProperties: false,
};

export const id_kegiatan_pendukung = {
   type: "object",
   required: ["id_kegiatan_pendukung"],
   properties: {
      id_kegiatan_pendukung: { type: "string", format: "uuid" },
   },
};

export const payloadSebaranProdi = {
   type: "object",
   required: ["sebaran_kegiatan_pendukung", "id_kegiatan_pendukung"],
   properties: {
      id_kegiatan_pendukung: { type: "string", format: "uuid" },
      sebaran_kegiatan_pendukung: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["checked", "id_program_studi"],
            properties: {
               checked: { type: "boolean" },
               id_program_studi: { type: "string", format: "uuid" },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_periode = {
   type: "object",
   required: ["id_periode"],
   properties: {
      id_periode: { type: "number", minimum: 5 },
   },
};

export const search = {
   type: "object",
   required: ["search"],
   properties: {
      search: { type: "string", minLength: 1 },
   },
};

export const payloadPeserta = {
   type: "object",
   required: ["id_kegiatan_pendukung", "id_riwayat_pendidikan", "sudah_isi_nilai", "apakah_ketua"],
   properties: {
      id_kegiatan_pendukung: { type: "string", format: "uuid" },
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      sudah_isi_nilai: { type: "string", enum: ["SUDAH", "BELUM"] },
      apakah_ketua: { type: "string", enum: ["IYA", "BUKAN"] },
   },
   additionalProperties: false,
};

export const id_peserta_kegiatan_pendukung = {
   type: "object",
   required: ["id_peserta_kegiatan_pendukung"],
   properties: {
      id_peserta_kegiatan_pendukung: { type: "string", format: "uuid" },
   },
};

export const payloadPembimbingKegiatanPendukung = {
   type: "object",
   required: ["id_kegiatan_pendukung", "id_jenis_pembimbing", "nip_pembimbing", "nama_pembimbing", "pembimbing_ke"],
   properties: {
      id_kegiatan_pendukung: { type: "string", format: "uuid" },
      id_jenis_pembimbing: { type: "string", minLength: 1 },
      nip_pembimbing: { type: "string", minLength: 1 },
      nama_pembimbing: { type: "string", minLength: 1 },
      no_telepon: { type: ["string", "null"] },
      email: {
         anyOf: [{ type: "string", format: "email", minLength: 1 }, { type: "null" }],
      },
      pembimbing_ke: { type: "number", minimum: 1 },
   },
   additionalProperties: false,
};

export const id_pembimbing_kegiatan_pendukung = {
   type: "object",
   required: ["id_pembimbing_kegiatan_pendukung"],
   properties: {
      id_pembimbing_kegiatan_pendukung: { type: "string", format: "uuid" },
   },
};

export interface RincianKegiatanService extends querystring {
   take: number;
   skip: number;
   id_kegiatan_pendukung: string;
}

export const id_rincian_kegiatan_pendukung = {
   type: "object",
   required: ["id_rincian_kegiatan_pendukung"],
   properties: {
      id_rincian_kegiatan_pendukung: { type: "string", format: "uuid" },
   },
};

export const payloadRincianKegiatanPendukung = {
   type: "object",
   required: ["id_kegiatan_pendukung", "tanggal_kegiatan", "id_pembimbing_kegiatan_pendukung", "topik"],
   properties: {
      id_kegiatan_pendukung: { type: "string", format: "uuid" },
      tanggal_kegiatan: { type: "string", format: "date" },
      id_pembimbing_kegiatan_pendukung: { type: "string", format: "uuid" },
      topik: { type: "string", minLength: 1 },
      deskripsi: { type: ["string", "null"] },
      link_pendukung: { type: ["string", "null"] },
      lampiran_pendukung: { type: ["string", "null"] },
   },
   additionalProperties: false,
};
