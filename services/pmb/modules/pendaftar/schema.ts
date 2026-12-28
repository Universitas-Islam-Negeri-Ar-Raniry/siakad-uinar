import { paginationQuerySchema } from "../../common/schema";
import { iya_tidak } from "../../../types/iya_tidak";
import { jenis_golongan_darah } from "../../../types/jenis_golongan_darah";
import { JenisKelamin } from "../../../types/jeniskelamin";
import { STATUS_VERIFIKASI_PENDAFTAR } from "./verifikasi-berkas";

/** Kode "Lainnya"; bukan gabungan semua bit, jadi tidak boleh digabung dengan jenis lain. */
export const ID_KEBUTUHAN_KHUSUS_LAINNYA = 65535;

/**
 * Jenis kebutuhan khusus dasar. `id` tabel `kebutuhan_khusus` adalah bitmask (A=1, B=2, C=4, ... Q=32768);
 * baris lain adalah gabungannya. Pendaftar menyimpan tiap jenis sebagai baris terpisah, jadi cukup jenis dasar
 * ditambah 65535 ("Lainnya").
 */
export const ID_KEBUTUHAN_KHUSUS_DASAR = [...Array.from({ length: 16 }, (_, i) => 1 << i), ID_KEBUTUHAN_KHUSUS_LAINNYA];

/** Pasangan bit yang tidak boleh digabung: C (ringan) dengan C1 (sedang), D (ringan) dengan D1 (sedang). */
export const KEBUTUHAN_KHUSUS_EKSKLUSIF: readonly (readonly [number, number])[] = [
   [4, 8],
   [16, 32],
];

const iyaTidak = { type: "string", enum: Object.values(iya_tidak) };
const iyaTidakNullable = { type: ["string", "null"], enum: [...Object.values(iya_tidak), null] };
const tanggal = { type: "string", format: "date" };
const digits = (length: number) => ({ type: "string", pattern: `^\\d{${length}}$` });
const optionalText = (maxLength: number) => ({ type: ["string", "null"], maxLength });

export const queryPendaftar = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
      // Frontend mengirim string kosong saat filter belum dipilih.
      id_periode_pendaftaran: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
      id_jenis_program: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
      // Lingkup dari beranda dashboard.
      id_periode: { anyOf: [{ type: "integer" }, { type: "string", maxLength: 0 }] },
      id_gelombang: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
      id_jalur_pendaftaran: { anyOf: [{ type: "integer" }, { type: "string", maxLength: 0 }] },
      aktif: { type: "string", enum: [...Object.values(iya_tidak), ""] },
      finalisasi_data: { type: "string", enum: [...Object.values(iya_tidak), ""] },
      status_verifikasi_berkas: { type: "string", enum: [...STATUS_VERIFIKASI_PENDAFTAR, ""] },
      status_bayar_formulir: { type: "string", enum: [...Object.values(iya_tidak), ""] },
   },
};

export const id_pendaftar = {
   type: "object",
   required: ["id_pendaftar"],
   properties: {
      id_pendaftar: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

/** Data diri pendaftar; dipakai bersama oleh tambah dan ubah. */
const biodataProperties = {
   nama_mahasiswa: { type: "string", minLength: 1, maxLength: 100 },
   jenis_kelamin: { type: "string", enum: Object.values(JenisKelamin) },
   tempat_lahir: { type: "string", minLength: 1, maxLength: 32 },
   tanggal_lahir: tanggal,
   id_agama: { type: "integer", minimum: 1 },
   nik: digits(16),
   nisn: digits(10),
   npwp: { type: ["string", "null"], pattern: "^(\\d{15,16})?$" },
   nomor_kk: digits(16),
   id_negara: { type: "string", minLength: 2, maxLength: 2 },
   jalan: { type: "string", minLength: 1, maxLength: 100 },
   dusun: { type: "string", minLength: 1, maxLength: 60 },
   rt: { type: ["string", "null"], pattern: "^(\\d{1,2})?$" },
   rw: { type: ["string", "null"], pattern: "^(\\d{1,2})?$" },
   kelurahan: optionalText(60),
   kode_pos: { type: "integer", minimum: 0, maximum: 99999 },
   id_wilayah: { type: "string", minLength: 1, maxLength: 8 },
   id_jenis_tinggal: { type: "integer", minimum: 1 },
   id_alat_transportasi: { type: "integer", minimum: 1 },
   telepon: optionalText(20),
   handphone: optionalText(20),
   email: { type: "string", format: "email", maxLength: 60 },
   penerima_kps: iyaTidakNullable,
   nomor_kps: optionalText(80),
   id_suku: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
   berat_badan: { type: ["number", "null"], minimum: 0, maximum: 999.99 },
   tinggi_badan: { type: ["number", "null"], minimum: 0, maximum: 999.99 },
   golongan_darah: { type: ["string", "null"], enum: [...Object.values(jenis_golongan_darah), null] },
   id_jas_almamater: { type: "integer", minimum: 1 },
   kebutuhan_khusus: iyaTidak,
   id_kebutuhan_khusus: {
      type: "array",
      items: { type: "integer", enum: ID_KEBUTUHAN_KHUSUS_DASAR },
      uniqueItems: true,
   },
   aktif: iyaTidak,
   finalisasi_data: iyaTidak,
};

const biodataRequired = [
   "nama_mahasiswa",
   "jenis_kelamin",
   "tempat_lahir",
   "tanggal_lahir",
   "id_agama",
   "nik",
   "nisn",
   "nomor_kk",
   "id_negara",
   "jalan",
   "dusun",
   "kode_pos",
   "id_wilayah",
   "id_jenis_tinggal",
   "id_alat_transportasi",
   "email",
   "id_jas_almamater",
];

/** `kode_pendaftar` dan `tanggal_daftar` diisi server saat pendaftar dibuat. */
export const payloadCreatePendaftar = {
   type: "object",
   required: ["id_periode_pendaftaran", "id_jenis_program_periode_pendaftaran", ...biodataRequired],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      id_jenis_program_periode_pendaftaran: { type: "string", format: "uuid" },
      ...biodataProperties,
   },
   additionalProperties: false,
};

/** Periode, jenis program, kode pendaftar, dan tanggal daftar tidak bisa diubah. */
export const payloadUpdatePendaftar = {
   type: "object",
   required: biodataRequired,
   properties: biodataProperties,
   additionalProperties: false,
};

export const queryCariWilayah = {
   type: "object",
   required: ["query"],
   properties: {
      query: { type: "string", minLength: 3 },
   },
};

export const id_pilihan_prodi_pendaftar = {
   type: "object",
   required: ["id_pilihan_prodi_pendaftar"],
   properties: {
      id_pilihan_prodi_pendaftar: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryPilihanProdiPendaftar = {
   ...paginationQuerySchema,
   required: [...paginationQuerySchema.required, "id_pendaftar"],
   properties: {
      ...paginationQuerySchema.properties,
      id_pendaftar: { type: "string", format: "uuid" },
   },
};

/** Periode diambil dari periode pendaftar dan nomor pilihan diberikan server, jadi keduanya tidak dikirim lewat payload. */
export const payloadCreatePilihanProdiPendaftar = {
   type: "object",
   required: ["id_pendaftar", "id_program_studi"],
   properties: {
      id_pendaftar: { type: "string", format: "uuid" },
      id_program_studi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

/** Pendaftar pemilik dan nomor pilihan tidak bisa diubah. */
export const payloadUpdatePilihanProdiPendaftar = {
   type: "object",
   required: ["id_program_studi"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

/** Urutan baru pilihan: `urutan` berisi semua id pilihan milik pendaftar, dari pilihan pertama. */
export const payloadUrutanPilihanProdiPendaftar = {
   type: "object",
   required: ["id_pendaftar", "urutan"],
   properties: {
      id_pendaftar: { type: "string", format: "uuid" },
      urutan: {
         type: "array",
         minItems: 1,
         uniqueItems: true,
         items: { type: "string", format: "uuid" },
      },
   },
   additionalProperties: false,
};

const idReferensiNullable = { type: ["integer", "null"], minimum: 1 };

/** Data diri orang tua; ayah dan ibu memakai aturan yang sama. */
const orangTuaProperties = {
   nik: { type: ["string", "null"], pattern: "^(\\d{16})?$" },
   nama: { type: "string", minLength: 1, maxLength: 100 },
   tanggal_lahir: tanggal,
   id_pendidikan: { type: "integer", minimum: 1 },
   id_pekerjaan: { type: "integer", minimum: 1 },
   id_penghasilan: { type: "integer", minimum: 1 },
   /** Bitmask gabungan jenis kebutuhan khusus (`0` = tidak ada, `65535` = lainnya); `null` disimpan sebagai `0`. */
   id_kebutuhan_khusus: { type: ["integer", "null"], minimum: 0, maximum: ID_KEBUTUHAN_KHUSUS_LAINNYA },
};

/** Pekerjaan dan penghasilan orang tua wajib diisi (kolom NOT NULL di `ayah_pendaftar` dan `ibu_pendaftar`). */
const payloadOrangTua = {
   type: "object",
   required: ["nama", "tanggal_lahir", "id_pendidikan", "id_pekerjaan", "id_penghasilan"],
   properties: orangTuaProperties,
   additionalProperties: false,
};

export const payloadAyahPendaftar = payloadOrangTua;
export const payloadIbuPendaftar = payloadOrangTua;

export const payloadWaliPendaftar = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1, maxLength: 100 },
      tanggal_lahir: { type: ["string", "null"], format: "date" },
      id_pendidikan: idReferensiNullable,
      id_pekerjaan: idReferensiNullable,
      id_penghasilan: idReferensiNullable,
   },
   additionalProperties: false,
};

/** Pendidikan terakhir pendaftar (1:1, kunci `id_pendaftar`). */
/** UUID opsional: `null`, string kosong, atau UUID. */
const optionalUuid = { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] };

/**
 * Pendidikan terakhir. `nisn` dan `tahun_lulus` wajib untuk semua jenjang; kolom sekolah (`id_sekolah`,
 * `nama_jurusan`, `nilai_un`) wajib untuk jenjang sekolah; seluruh kolom perguruan tinggi wajib untuk jenjang perguruan tinggi (dicek di service). Kolom sekolah dan kolom perguruan tinggi (`id_all_pt`, `id_all_prodi`, `nim`, `ipk`, `sks`)
 * hanya disimpan sesuai kelompok jenjang yang dipilih.
 */
export const payloadPendidikanPendaftar = {
   type: "object",
   required: ["id_jenjang_pend", "id_wilayah", "id_jenis_institusi", "nisn", "tahun_lulus"],
   properties: {
      id_jenjang_pend: { type: "integer", minimum: 1 },
      id_wilayah: { type: "string", minLength: 1, maxLength: 8 },
      id_jenis_institusi: { type: "string", format: "uuid" },
      nisn: digits(10),
      tahun_lulus: { type: "integer", minimum: 1950, maximum: 9999 },
      id_sekolah: optionalUuid,
      nama_jurusan: optionalText(255),
      nilai_un: optionalText(20),
      id_all_pt: optionalUuid,
      id_all_prodi: optionalUuid,
      nim: optionalText(50),
      ipk: { type: ["number", "null"], minimum: 0, maximum: 4 },
      sks: { type: ["integer", "null"], minimum: 0, maximum: 1000 },
   },
   additionalProperties: false,
};

export const queryCariPendidikan = {
   type: "object",
   required: ["query"],
   properties: {
      query: { type: "string", minLength: 3 },
   },
};

export const id_all_pt = {
   type: "object",
   required: ["id_all_pt"],
   properties: {
      id_all_pt: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
