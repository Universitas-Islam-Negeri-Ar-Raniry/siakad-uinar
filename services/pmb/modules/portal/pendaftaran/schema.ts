import {
   payloadAyahPendaftar,
   payloadCreatePendaftar,
   payloadIbuPendaftar,
   payloadPendidikanPendaftar,
   payloadUpdatePendaftar,
   payloadUpdatePilihanProdiPendaftar,
   payloadWaliPendaftar,
} from "../../pendaftar/schema";

/** Status aktif dan finalisasi diatur server/admin, bukan oleh pendaftar. */
const tanpaStatus = <T extends { properties: Record<string, unknown> }>(schema: T): T => {
   const { aktif: _aktif, finalisasi_data: _finalisasi, ...properties } = schema.properties;
   return { ...schema, properties };
};

export const payloadCreatePendaftaran = tanpaStatus(payloadCreatePendaftar);
export const payloadBiodata = tanpaStatus(payloadUpdatePendaftar);
/** Ayah, ibu, dan wali disimpan sekaligus; `wali: null` menghapus data wali. */
export const payloadKeluarga = {
   type: "object",
   required: ["ayah", "ibu"],
   properties: {
      ayah: payloadAyahPendaftar,
      ibu: payloadIbuPendaftar,
      wali: { ...payloadWaliPendaftar, type: ["object", "null"] },
   },
} as const;
export const payloadPendidikan = payloadPendidikanPendaftar;
export const payloadPilihanProdi = payloadUpdatePilihanProdiPendaftar;

export const payloadUrutanPilihan = {
   type: "object",
   required: ["urutan"],
   properties: {
      urutan: { type: "array", minItems: 1, uniqueItems: true, items: { type: "string", format: "uuid" } },
   },
   additionalProperties: false,
};

export const id_pendaftar = {
   type: "object",
   required: ["id_pendaftar"],
   properties: { id_pendaftar: { type: "string", format: "uuid" } },
};

export const id_syarat = {
   type: "object",
   required: ["id_pendaftar", "id_syarat_pendaftaran"],
   properties: {
      id_pendaftar: { type: "string", format: "uuid" },
      id_syarat_pendaftaran: { type: "string", format: "uuid" },
   },
};

export const id_pilihan = {
   type: "object",
   required: ["id_pendaftar", "id_pilihan_prodi_pendaftar"],
   properties: {
      id_pendaftar: { type: "string", format: "uuid" },
      id_pilihan_prodi_pendaftar: { type: "string", format: "uuid" },
   },
};

export const queryCari = {
   type: "object",
   required: ["query"],
   properties: { query: { type: "string", minLength: 3, maxLength: 100 } },
};

export const id_all_pt = {
   type: "object",
   required: ["id_all_pt"],
   properties: { id_all_pt: { type: "string", format: "uuid" } },
};

const objek = { type: "object", additionalProperties: true };

export const responseData = {
   type: "object",
   required: ["success"],
   properties: {
      success: { type: "boolean" },
      message: { type: "string" },
      data: { anyOf: [objek, { type: "array", items: objek }] },
   },
};

const isianKlaim = {
   nomor_ujian: { type: "string", minLength: 1, maxLength: 100 },
   tanggal_lahir: { type: "string", format: "date" },
   nama_ibu: { type: "string", minLength: 1, maxLength: 100 },
};

export const payloadPeriksaKlaim = {
   type: "object",
   required: ["nomor_ujian", "tanggal_lahir", "nama_ibu"],
   properties: isianKlaim,
   additionalProperties: false,
};

/** Tiga isian klaim ditambah biodata; nama dan tanggal lahir akhirnya diambil dari baris impor. */
export const payloadKlaim = {
   type: "object",
   required: [...new Set([...payloadBiodata.required, "nomor_ujian", "nama_ibu"])],
   properties: { ...payloadBiodata.properties, ...isianKlaim },
   additionalProperties: false,
};
