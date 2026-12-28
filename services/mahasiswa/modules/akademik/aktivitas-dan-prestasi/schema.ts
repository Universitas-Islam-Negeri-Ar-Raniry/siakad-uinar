import { jenis_kegiatan_aktivitas } from "../../../../types/jenis_kegiatan_aktivitas";

const nullableString = { type: ["string", "null"] };
const requiredDate = { type: "string", format: "date" };
const positiveInteger = { type: "integer", minimum: 1 };

export const id_aktivitas_prestasi = {
   type: "object",
   required: ["id_aktivitas_prestasi"],
   properties: {
      id_aktivitas_prestasi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const aktivitasPrestasiQuerySchema = {
   type: "object",
   required: ["limit", "page"],
   properties: {
      limit: { type: "number" },
      page: { type: "number" },
      search: { type: "string" },
   },
};

/**
 * Payload aktivitas & prestasi oleh mahasiswa.
 * id_riwayat_pendidikan, tanggal_pengajuan, valid, tampil_di_skpi, validator, keterangan,
 * dan dokumen pendukung diisi oleh server / admin, sehingga tidak diterima di sini.
 */
export const payloadAktivitasPrestasi = {
   type: "object",
   required: [
      "id_kelompok_aktivitas_mahasiswa",
      "id_periode",
      "nama_aktivitas",
      "id_tingkat_prestasi",
      "jenis_kegiatan",
      "penyelenggara",
      "tanggal_mulai",
      "tanggal_selesai",
      "id_jenis_dokumen_pendukung",
   ],
   properties: {
      id_kelompok_aktivitas_mahasiswa: positiveInteger,
      id_periode: positiveInteger,
      nama_aktivitas: { type: "string", minLength: 1 },
      nama_aktivitas_en: nullableString,
      id_tingkat_prestasi: positiveInteger,
      id_peringkat_aktivitas: { anyOf: [{ type: "null" }, { type: "string", format: "uuid" }] },
      jenis_kegiatan: { type: "string", enum: Object.values(jenis_kegiatan_aktivitas) },
      jabatan: nullableString,
      lokasi_aktivitas: nullableString,
      penyelenggara: { type: "string", minLength: 1 },
      tanggal_mulai: requiredDate,
      tanggal_selesai: requiredDate,
      id_jenis_dokumen_pendukung: { type: "string", format: "uuid" },
      nomor_sk: nullableString,
      tanggal_sk: { anyOf: [{ type: "null" }, requiredDate] },
   },
   additionalProperties: false,
};
