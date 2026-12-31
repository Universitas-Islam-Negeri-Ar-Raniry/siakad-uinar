export const submitSchema = {
   type: "object",
   required: ["id_riwayat_pendidikan", "tanggal_pengajuan", "topik", "judul", "status"],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      tanggal_pengajuan: { type: "string", format: "date" },
      topik: { type: "string", minLength: 1 },
      topik_en: { type: ["string", "null"] },
      judul: { type: "string", minLength: 1 },
      judul_en: { type: ["string", "null"] },
      status: { type: "string", enum: ["AKTIF", "REVISI", "DITOLAK"] },
      abstrak: { type: ["string", "null"] },
   },
   additionalProperties: false,
};

export const ubahProposal = {
   type: "object",
   required: ["tanggal_pengajuan", "topik", "judul", "status", "update_at_awal"],
   properties: {
      tanggal_pengajuan: { type: "string", format: "date" },
      topik: { type: "string", minLength: 1 },
      topik_en: { type: ["string", "null"] },
      judul: { type: "string", minLength: 1 },
      judul_en: { type: ["string", "null"] },
      status: { type: "string", enum: ["DIAJUKAN", "AKTIF", "REVISI", "DITOLAK"] },
      catatan: { type: ["string", "null"], maxLength: 2000 },
      abstrak: { type: ["string", "null"] },
      // Waktu perubahan terakhir saat form dibuka; dipakai untuk menolak simpan bila datanya sudah berubah.
      update_at_awal: { type: ["string", "null"], maxLength: 40 },
   },
   additionalProperties: false,
};

export const cariMahasiswa = {
   type: "object",
   required: ["keyword"],
   properties: {
      keyword: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_proposal_tugas_akhir = {
   type: "object",
   required: ["id_proposal_tugas_akhir"],
   properties: {
      id_proposal_tugas_akhir: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const id_program_studi = {
   type: "object",
   required: ["id_program_studi"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
   },
};

export const id_jenis_aktivitas_mahasiswa = {
   type: "object",
   required: ["id_jenis_aktivitas_mahasiswa"],
   properties: {
      id_jenis_aktivitas_mahasiswa: { type: "integer", minimum: 1 },
   },
};

export const payloadBimbinganProposal = {
   type: "object",
   required: ["pembimbing_proposal"],
   properties: {
      pembimbing_proposal: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_proposal_tugas_akhir", "nip_dosen", "nama_dosen", "pembiming_ke"],
            properties: {
               id_proposal_tugas_akhir: { type: "string", format: "uuid" },
               nip_dosen: { type: "string", minLength: 1 },
               nama_dosen: { type: "string", minLength: 1 },
               pembiming_ke: { type: "number", minimum: 1 },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const keputusanProposal = {
   type: "object",
   required: ["status"],
   properties: {
      status: { type: "string", enum: ["AKTIF", "REVISI", "DITOLAK"] },
      catatan: { type: ["string", "null"], maxLength: 2000 },
   },
   additionalProperties: false,
};

export const filterProposal = {
   type: "object",
   properties: {
      search: { type: "string", maxLength: 255 },
      status: { type: "string", enum: ["", "DIAJUKAN", "AKTIF", "REVISI", "DITOLAK"] },
   },
};
