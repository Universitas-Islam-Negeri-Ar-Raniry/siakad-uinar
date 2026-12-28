export const tanggal = {
   type: "object",
   properties: {
      tanggal: {
         anyOf: [{ type: "null" }, { type: "string", format: "date" }],
      },
   },
};

export const id_program_studi = {
   type: "object",
   properties: {
      id_program_studi: {
         anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }],
      },
   },
};

export const id_kelas_kuliah_jadwal = {
   type: "object",
   required: ["id_kelas_kuliah_jadwal"],
   properties: {
      id_kelas_kuliah_jadwal: { type: "string", format: "uuid" },
   },
};

export const payloadPresensiMahasiswa = {
   type: "object",
   required: ["presensi_mahasiswa", "id_kelas_kuliah_jadwal"],
   properties: {
      id_kelas_kuliah_jadwal: { type: "string", format: "uuid" },
      presensi_mahasiswa: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_riwayat_pendidikan", "id_kelas_kuliah_jadwal", "id_status_hadir"],
            properties: {
               id_riwayat_pendidikan: { type: "string", format: "uuid" },
               id_kelas_kuliah_jadwal: { type: "string", format: "uuid" },
               id_status_hadir: { type: "string", format: "uuid" },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};
