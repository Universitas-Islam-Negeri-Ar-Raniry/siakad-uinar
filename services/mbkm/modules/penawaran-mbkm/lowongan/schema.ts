import { program_mbkm } from "../../../../types/program_mbkm";

const nullableString = { type: ["string", "null"] };
const nullableDate = { type: ["string", "null"], format: "date" };
const requiredDate = { type: "string", format: "date" };
const positiveInteger = { type: "integer", minimum: 1 };

export const id_lowongan_mbkm = {
   type: "object",
   required: ["id_lowongan_mbkm"],
   properties: {
      id_lowongan_mbkm: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const lowonganMbkmQuerySchema = {
   type: "object",
   required: ["limit", "page"],
   properties: {
      limit: { type: "number" },
      page: { type: "number" },
      search: { type: "string" },
      id_periode: { type: "string", pattern: "^[0-9]*$" },
      id_unit_pengampu: { type: "string", anyOf: [{ maxLength: 0 }, { format: "uuid" }] },
      program_mbkm: { type: "string", enum: ["", ...Object.values(program_mbkm)] },
   },
};

export const payloadLowonganMbkm = {
   type: "object",
   required: [
      "id_periode",
      "id_unit_pengampu",
      "id_unit_pelaksana",
      "id_jenis_aktivitas_mahasiswa",
      "judul",
      "program_mbkm",
      "tanggal_mulai",
      "kuota",
      "id_instansi_tujuan",
      "tanggal_awal_pendaftaran",
      "tanggal_akhir_pendaftaran",
   ],
   properties: {
      id_periode: positiveInteger,
      id_unit_pengampu: { type: "string", format: "uuid" },
      id_unit_pelaksana: { type: "string", format: "uuid" },
      id_jenis_aktivitas_mahasiswa: positiveInteger,
      judul: { type: "string", minLength: 1 },
      program_mbkm: { type: "string", enum: Object.values(program_mbkm) },
      tanggal_mulai: requiredDate,
      tanggal_selesai: nullableDate,
      durasi_aktivitas: nullableString,
      kuota: positiveInteger,
      id_instansi_tujuan: positiveInteger,
      tanggal_awal_pendaftaran: requiredDate,
      tanggal_akhir_pendaftaran: requiredDate,
      nomor_sk: nullableString,
      tanggal_sk: nullableDate,
      deskripsi: nullableString,
      capaian_dan_materi: nullableString,
   },
   additionalProperties: false,
};

export const id_pembimbing_mbkm = {
   type: "object",
   required: ["id_pembimbing_mbkm"],
   properties: {
      id_pembimbing_mbkm: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const pembimbingMbkmQuerySchema = {
   type: "object",
   required: ["id_lowongan_mbkm"],
   properties: {
      search: { type: "string" },
      id_lowongan_mbkm: { type: "string", format: "uuid" },
   },
};

export const payloadPembimbingMbkm = {
   type: "object",
   required: ["id_lowongan_mbkm", "nip", "nama", "pembimbing_ke"],
   properties: {
      id_lowongan_mbkm: { type: "string", format: "uuid" },
      nip: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      pembimbing_ke: positiveInteger,
   },
   additionalProperties: false,
};
