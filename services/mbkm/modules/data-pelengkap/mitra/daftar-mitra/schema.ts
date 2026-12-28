const nullableString = { type: ["string", "null"] };
const nullableUuid = { type: ["string", "null"], format: "uuid" };

export const id_instansi = {
   type: "object",
   required: ["id_instansi"],
   properties: {
      id_instansi: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const payloadDaftarMitra = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
      alamat: nullableString,
      telepon: nullableString,
      email: nullableString,
      website: nullableString,
      id_jenis_mitra: nullableUuid,
      id_jenis_industri: nullableUuid,
      id_ukuran_mitra: nullableUuid,
      id_wilayah: { type: ["string", "null"], maxLength: 8 },
   },
   additionalProperties: false,
};

export const cariWilayahQuerySchema = {
   type: "object",
   required: ["search"],
   properties: {
      search: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_posisi_pekerjaan_mitra = {
   type: "object",
   required: ["id_posisi_pekerjaan_mitra"],
   properties: {
      id_posisi_pekerjaan_mitra: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const posisiPekerjaanQuerySchema = {
   type: "object",
   required: ["id_instansi"],
   properties: {
      id_instansi: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const payloadPosisiPekerjaanMitra = {
   type: "object",
   required: ["id_instansi", "id_posisi_pekerjaan", "aktif"],
   properties: {
      id_instansi: { type: "integer", minimum: 1 },
      id_posisi_pekerjaan: { type: "string", format: "uuid" },
      aktif: { type: "string", enum: ["IYA", "TIDAK"] },
   },
   additionalProperties: false,
};

export const id_pembimbing_instansi = {
   type: "object",
   required: ["id_pembimbing_instansi"],
   properties: {
      id_pembimbing_instansi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const pembimbingInstansiQuerySchema = {
   type: "object",
   required: ["id_instansi"],
   properties: {
      id_instansi: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const payloadPembimbingInstansi = {
   type: "object",
   required: ["id_instansi", "nama_pegawai", "jekel", "telepon"],
   properties: {
      id_instansi: { type: "integer", minimum: 1 },
      nama_pegawai: { type: "string", minLength: 1 },
      gelar_depan: nullableString,
      gelar_belakang: nullableString,
      jekel: { type: "string", enum: ["L", "P"] },
      id_agama: { type: ["integer", "null"], minimum: 1 },
      telepon: { type: "string", minLength: 1 },
      telepon_alternatif: nullableString,
      email: nullableString,
      alamat: nullableString,
   },
   additionalProperties: false,
};

const optionalUuidFilter = { type: "string", anyOf: [{ maxLength: 0 }, { format: "uuid" }] };

export const daftarMitraQuerySchema = {
   type: "object",
   required: ["limit", "page"],
   properties: {
      limit: { type: "number" },
      page: { type: "number" },
      search: { type: "string" },
      id_jenis_mitra: optionalUuidFilter,
      id_jenis_industri: optionalUuidFilter,
      id_ukuran_mitra: optionalUuidFilter,
   },
};
