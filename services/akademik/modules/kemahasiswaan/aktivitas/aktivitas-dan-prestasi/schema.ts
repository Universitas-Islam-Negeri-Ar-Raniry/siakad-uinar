export const id_aktivitas_prestasi = {
   type: "object",
   required: ["id_aktivitas_prestasi"],
   properties: {
      id_aktivitas_prestasi: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const id_penanggung_jawab_aktivitas = {
   type: "object",
   required: ["id_penanggung_jawab_aktivitas"],
   properties: {
      id_penanggung_jawab_aktivitas: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const payloadAktivitasPrestasi = {
   type: "object",
   required: [
      "id_riwayat_pendidikan",
      "id_kelompok_aktivitas_mahasiswa",
      "id_periode",
      "nama_aktivitas",
      "id_tingkat_prestasi",
      "id_peringkat_aktivitas",
      "jenis_kegiatan",
      "penyelenggara",
      "tanggal_mulai",
      "tanggal_selesai",
      "id_jenis_dokumen_pendukung",
      "tanggal_pengajuan",
      "valid",
   ],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      id_kelompok_aktivitas_mahasiswa: { type: "string", format: "uuid" },
      id_periode: { type: "integer", minimum: 1 },
      nama_aktivitas: { type: "string", minLength: 1 },
      nama_aktivitas_en: { type: ["string", "null"] },
      id_tingkat_prestasi: { type: "integer", minimum: 1 },
      id_peringkat_aktivitas: { anyOf: [{ type: "null" }, { type: "string", format: "uuid" }] },
      jenis_kegiatan: { type: "string", enum: ["AKADEMIK", "NON_AKADEMIK"] },
      jabatan: { type: ["string", "null"] },
      lokasi_aktivitas: { type: ["string", "null"] },
      penyelenggara: { type: "string", minLength: 1 },
      tanggal_mulai: { type: "string", format: "date" },
      tanggal_selesai: { type: "string", format: "date" },
      id_jenis_dokumen_pendukung: { type: "string", format: "uuid" },
      nomor_sk: { type: ["string", "null"] },
      tanggal_sk: { type: ["string", "null"], format: "date" },
      tanggal_pengajuan: { type: "string", format: "date" },
      valid: { type: "string", enum: ["BELUM_DIVALIDASI", "VALID", "TIDAK_VALID"] },
      tampil_di_skpi: {
         anyOf: [{ type: "null" }, { type: "string", enum: ["IYA", "TIDAK"] }],
      },
      validator: { type: ["string", "null"] },
      keterangan: { type: ["string", "null"] },
      penanggung_jawab_aktivitas: {
         type: "array",
         items: {
            type: "object",
            properties: {
               nip: {
                  anyOf: [{ type: "null" }, { type: "string", minLength: 1 }],
               },
               nama: {
                  anyOf: [{ type: "null" }, { type: "string", minLength: 1 }],
               },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};
