import { program_mbkm } from "../../../../types/program_mbkm";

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

export const aktivitasQuerySchema = {
   type: "object",
   required: ["limit", "page"],
   properties: {
      limit: { type: "number" },
      page: { type: "number" },
      search: { type: "string" },
   },
};

/**
 * Payload pendaftaran aktivitas MBKM oleh mahasiswa.
 * id_riwayat_pendidikan, id_status_aktivitas_mbkm, nomor_sk, dan tanggal_sk diisi oleh server.
 */
export const payloadDaftarAktivitas = {
   type: "object",
   required: [
      "id_periode",
      "id_jenis_aktivitas_mahasiswa",
      "judul",
      "program_mbkm",
      "tanggal_mulai",
      "tanggal_selesai",
      "id_instansi",
      "id_posisi_pekerjaan_mitra",
   ],
   properties: {
      id_periode: positiveInteger,
      id_jenis_aktivitas_mahasiswa: positiveInteger,
      judul: { type: "string", minLength: 1 },
      judul_en: nullableString,
      program_mbkm: { type: "string", enum: Object.values(program_mbkm) },
      tanggal_mulai: requiredDate,
      tanggal_selesai: requiredDate,
      deskripsi: nullableString,
      capaian_dan_materi: nullableString,
      id_instansi: positiveInteger,
      id_posisi_pekerjaan_mitra: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
