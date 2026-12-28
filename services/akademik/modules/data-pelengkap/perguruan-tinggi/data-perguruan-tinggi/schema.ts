const nullableString = { type: ["string", "null"] };
const nullableDate = { type: ["string", "null"], format: "date" };
const optionalUuid = { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] };

export const payloadPerguruanTinggi = {
   type: "object",
   required: ["kode", "nama", "nama_en", "nama_singkat", "id_jenis_perguruan_tinggi"],
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      nama_en: { type: "string", minLength: 1 },
      nama_singkat: { type: "string", minLength: 1 },
      id_jenis_perguruan_tinggi: { type: "string", minLength: 1 },
      id_lembaga_naungan: { type: ["string", "null"], format: "uuid" },
      id_periode_berdiri: { type: ["integer", "null"], minimum: 1 },
      nomor_sk_pendirian: nullableString,
      tanggal_sk_pendirian: nullableDate,
      nip_rektor: nullableString,
      nama_rektor: nullableString,
      nip_warek_1: nullableString,
      nama_warek_1: nullableString,
      nip_warek_2: nullableString,
      nama_warek_2: nullableString,
      nip_warek_3: nullableString,
      nama_warek_3: nullableString,
      nip_warek_4: nullableString,
      nama_warek_4: nullableString,
      lembaga_akreditasi: nullableString,
      id_akreditasi: optionalUuid,
      nilai_akreditasi: nullableString,
      nomor_sk_akreditasi: nullableString,
      tanggal_sk_akreditasi: nullableDate,
      tanggal_berlaku_akreditasi: nullableDate,
      tanggal_berakhir_akreditasi: nullableDate,
      visi: nullableString,
      misi: nullableString,
      alamat: nullableString,
      telepon: nullableString,
      email: { type: ["string", "null"] },
      alamat_website: nullableString,
      fax: nullableString,
   },
   additionalProperties: false,
};

export const id_perguruan_tinggi = {
   type: "object",
   required: ["id_perguruan_tinggi"],
   properties: {
      id_perguruan_tinggi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
