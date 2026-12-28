import { program_mbkm } from "../../../types/program_mbkm";

const nullableString = { type: ["string", "null"] };
const requiredDate = { type: "string", format: "date" };
const positiveInteger = { type: "integer", minimum: 1 };

export const id_aktivitas_mbkm = {
   type: "object",
   required: ["id_aktivitas_mbkm"],
   properties: {
      id_aktivitas_mbkm: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const cariMahasiswaQuerySchema = {
   type: "object",
   required: ["search"],
   properties: {
      search: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const aktivitasMbkmQuerySchema = {
   type: "object",
   required: ["limit", "page"],
   properties: {
      limit: { type: "number" },
      page: { type: "number" },
      search: { type: "string" },
      id_periode: { type: "string", pattern: "^[0-9]*$" },
      id_status_aktivitas_mbkm: {
         anyOf: [
            { type: "string", maxLength: 0 },
            { type: "string", format: "uuid" },
         ],
      },
      program_mbkm: { type: "string", enum: ["", ...Object.values(program_mbkm)] },
   },
};

export const payloadAktivitasMbkm = {
   type: "object",
   required: [
      "id_periode",
      "id_jenis_aktivitas_mahasiswa",
      "id_status_aktivitas_mbkm",
      "id_riwayat_pendidikan",
      "judul",
      "program_mbkm",
      "tanggal_mulai",
      "tanggal_selesai",
      "nomor_sk",
      "tanggal_sk",
      "id_instansi",
      "id_posisi_pekerjaan_mitra",
   ],
   properties: {
      id_periode: positiveInteger,
      id_jenis_aktivitas_mahasiswa: positiveInteger,
      id_status_aktivitas_mbkm: { type: "string", format: "uuid" },
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      judul: { type: "string", minLength: 1 },
      judul_en: nullableString,
      program_mbkm: { type: "string", enum: Object.values(program_mbkm) },
      tanggal_mulai: requiredDate,
      tanggal_selesai: requiredDate,
      deskripsi: nullableString,
      nomor_sk: { type: "string", minLength: 1 },
      tanggal_sk: requiredDate,
      capaian_dan_materi: nullableString,
      id_instansi: positiveInteger,
      id_posisi_pekerjaan_mitra: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const id_matakuliah_konversi_mbkm = {
   type: "object",
   required: ["id_matakuliah_konversi_mbkm"],
   properties: {
      id_matakuliah_konversi_mbkm: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const matakuliahKonversiMbkmQuerySchema = {
   type: "object",
   required: ["id_aktivitas_mbkm"],
   properties: {
      limit: { type: "number" },
      page: { type: "number" },
      search: { type: "string" },
      id_aktivitas_mbkm: { type: "string", format: "uuid" },
   },
};

export const payloadMatakuliahKonversiMbkm = {
   type: "object",
   required: ["id_aktivitas_mbkm", "id_matakuliah_kurikulum"],
   properties: {
      id_aktivitas_mbkm: { type: "string", format: "uuid" },
      id_matakuliah_kurikulum: {
         type: "array",
         minItems: 1,
         uniqueItems: true,
         items: { type: "string", format: "uuid" },
         errorMessage: { minItems: "Pilih minimal satu mata kuliah" },
      },
   },
   additionalProperties: false,
};

export const matakuliahKonversiFormOptionsQuerySchema = {
   type: "object",
   required: ["id_aktivitas_mbkm"],
   properties: {
      id_aktivitas_mbkm: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const id_pembimbing_aktivitas_mbkm = {
   type: "object",
   required: ["id_pembimbing_aktivitas_mbkm"],
   properties: {
      id_pembimbing_aktivitas_mbkm: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const pembimbingAktivitasMbkmQuerySchema = {
   type: "object",
   required: ["id_aktivitas_mbkm"],
   properties: {
      limit: { type: "number" },
      page: { type: "number" },
      search: { type: "string" },
      id_aktivitas_mbkm: { type: "string", format: "uuid" },
   },
};

export const payloadPembimbingAktivitasMbkm = {
   type: "object",
   required: ["id_aktivitas_mbkm", "id_jenis_pembimbing", "nip", "nama", "pembimbing_ke"],
   properties: {
      id_aktivitas_mbkm: { type: "string", format: "uuid" },
      id_jenis_pembimbing: { type: "string", minLength: 1 },
      nip: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      telepon: nullableString,
      email: {
         anyOf: [{ type: "string", format: "email", minLength: 1 }, { type: "null" }],
      },
      pembimbing_ke: positiveInteger,
   },
   additionalProperties: false,
};
