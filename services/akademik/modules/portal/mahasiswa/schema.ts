export const schemaBody = {
   type: "object",
   required: ["mahasiswa", "riwayat_pendidikan", "ayah", "ibu", "wali"],
   properties: {
      riwayat_pendidikan: {
         type: "object",
         required: [
            "nim",
            "id_jalur_pendaftaran",
            "id_periode_masuk",
            "tanggal_daftar",
            "id_prodi",
            "id_pembiayaan",
            "biaya_masuk",
            "id_tahun_kurikulum",
            "id_sistem_kuliah",
         ],
         properties: {
            nim: { type: "string", minLength: 1 },
            id_jalur_pendaftaran: { type: "integer", minimum: 1 },
            id_periode_masuk: { type: "number", minimum: 5 },
            tanggal_daftar: { type: "string", format: "date" },
            id_prodi: { type: "string", format: "uuid" },
            id_bidang_minat: { type: ["integer", "null"] },
            sks_diakui: { type: ["number", "null"] },
            id_perguruan_tinggi_asal: { type: ["string", "null"] },
            id_prodi_asal: { type: ["string", "null"] },
            id_pembiayaan: { type: "integer", minimum: 1 },
            biaya_masuk: { type: "number", minimum: 0 },
            id_tahun_kurikulum: { type: "string", format: "uuid" },
            id_sistem_kuliah: { type: "string", format: "uuid" },
            id_jenis_pendaftaran: { type: "integer", minimum: 1 },
            id_jalur_masuk: { type: "integer", minimum: 1 },
            id_status_mahasiswa: { type: "string", minLength: 1 },
            id_mahasiswa: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
         },
         additionalProperties: false,
      },
      mahasiswa: {
         type: "object",
         required: [
            "nama_mahasiswa",
            "jenis_kelamin",
            "tempat_lahir",
            "tanggal_lahir",
            "id_agama",
            "nik",
            "nisn",
            "id_negara",
            "kelurahan",
            "id_wilayah",
            "handphone",
            "email",
            "penerima_kps",
         ],
         properties: {
            nama_mahasiswa: { type: "string", minLength: 1 },
            jenis_kelamin: { type: "string", enum: ["L", "P"] },
            tempat_lahir: { type: "string", minLength: 1 },
            tanggal_lahir: { type: "string", format: "date" },
            id_agama: { type: "integer", minimum: 1 },
            nik: { type: "string", minLength: 16, maxLength: 16 },
            nisn: { type: "string", minLength: 1, maxLength: 10 },
            npwp: { type: ["string", "null"], maxLength: 16 },
            id_negara: { type: "string", minLength: 1 },
            jalan: { type: ["string", "null"] },
            dusun: { type: ["string", "null"] },
            rt: { type: ["string", "null"] },
            rw: { type: ["string", "null"] },
            kelurahan: { type: "string", minLength: 1 },
            kode_pos: {
               anyOf: [
                  { type: "null" },
                  {
                     type: "string",
                     pattern: "^\\d{5}$",
                  },
               ],
            },
            id_wilayah: { type: "string", minLength: 1 },
            id_jenis_tinggal: { type: ["integer", "null"] },
            id_alat_transportasi: { type: ["integer", "null"] },
            telepon: { type: ["string", "null"] },
            handphone: { type: ["string", "null"] },
            email: { type: "string", minLength: 1, format: "email" },
            penerima_kps: { type: "string", enum: ["IYA", "TIDAK"] },
            nomor_kps: { type: ["string", "null"] },
            id_kebutuhan_khusus: { type: ["integer", "null"] },
            email_campus: {
               anyOf: [{ type: "null" }, { type: "string", format: "email" }],
            },
            id_suku: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
            berat_badan: { type: ["number", "null"] },
            tinggi_badan: { type: ["number", "null"] },
            golongan_darah: {
               anyOf: [{ type: "null" }, { type: "string", enum: ["A", "B", "AB", "O", "TIDAK_TAHU"] }],
            },
            nomor_kk: { type: ["string", "null"] },
            id_jas_almamater: { type: ["integer", "null"] },
         },
         additionalProperties: false,
      },
      ayah: {
         type: "object",
         properties: {
            nik: {
               anyOf: [{ type: "null" }, { type: "string", minLength: 16, maxLength: 16 }],
            },
            nama: { type: ["string", "null"] },
            tanggal_lahir: {
               anyOf: [{ type: "null" }, { type: "string", format: "date" }],
            },
            id_pendidikan: { type: ["integer", "null"] },
            id_pekerjaan: { type: ["integer", "null"] },
            id_penghasilan: { type: ["integer", "null"] },
            id_kebutuhan_khusus: { type: ["integer", "null"] },
         },
         additionalProperties: false,
      },
      ibu: {
         type: "object",
         required: ["nama"],
         properties: {
            nik: {
               anyOf: [{ type: "null" }, { type: "string", minLength: 16, maxLength: 16 }],
            },
            nama: { type: "string", minLength: 1 },
            tanggal_lahir: {
               anyOf: [{ type: "null" }, { type: "string", format: "date" }],
            },
            id_pendidikan: { type: ["integer", "null"] },
            id_pekerjaan: { type: ["integer", "null"] },
            id_penghasilan: { type: ["integer", "null"] },
            id_kebutuhan_khusus: { type: ["integer", "null"] },
         },
         additionalProperties: false,
      },
      wali: {
         type: "object",
         properties: {
            nama: { type: ["string", "null"] },
            tanggal_lahir: {
               anyOf: [{ type: "null" }, { type: "string", format: "date" }],
            },
            id_pendidikan: { type: ["integer", "null"] },
            id_pekerjaan: { type: ["integer", "null"] },
            id_penghasilan: { type: ["integer", "null"] },
         },
         additionalProperties: false,
      },
   },
   anyOf: [
      {
         if: {
            required: ["mahasiswa"],
            properties: {
               mahasiswa: {
                  type: "object",
                  required: ["penerima_kps"],
                  properties: {
                     penerima_kps: { const: "IYA" },
                  },
               },
            },
         },
         then: {
            required: ["mahasiswa"],
            properties: {
               mahasiswa: {
                  type: "object",
                  required: ["penerima_kps", "nomor_kps"],
                  properties: {
                     penerima_kps: { type: "string", enum: ["IYA", "TIDAK"] },
                     nomor_kps: { type: "string", minLength: 1 },
                  },
               },
            },
         },
      },
   ],
   additionalProperties: false,
};

/* export const schemaBody = {
   type: "object",
   additionalProperties: false,
   required: ["riwayat_pendidikan", "mahasiswa", "ibu"],
   properties: {
      riwayat_pendidikan: {
         type: "object",
         additionalProperties: false,
         required: [
            "nim",
            "id_jalur_pendaftaran",
            "id_periode_masuk",
            "tanggal_daftar",
            "id_prodi",
            "id_pembiayaan",
            "biaya_masuk",
            "id_tahun_kurikulum",
            "id_sistem_kuliah",
         ],
         properties: {
            nim: {
               type: "string",
               minLength: 1,
            },
            id_jalur_pendaftaran: {
               type: "integer",
               minimum: 1,
            },
            id_periode_masuk: {
               type: "integer",
               minimum: 1,
            },
            tanggal_daftar: {
               type: "string",
               format: "date",
            },
            id_prodi: {
               type: "string",
               format: "uuid",
            },
            id_pembiayaan: {
               type: "integer",
               minimum: 1,
            },
            biaya_masuk: {
               type: "integer",
               minimum: 0,
            },
            id_tahun_kurikulum: { type: "string", format: "uuid" },
            id_sistem_kuliah: { type: "string", format: "uuid" },
            id_mahasiswa: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
         },
      },
      mahasiswa: {
         type: "object",
         additionalProperties: false,
         required: [
            "nama_mahasiswa",
            "jenis_kelamin",
            "tempat_lahir",
            "tanggal_lahir",
            "id_agama",
            "nik",
            "nisn",
            "id_negara",
            "kelurahan",
            "id_wilayah",
            "handphone",
            "email",
            "penerima_kps",
         ],
         properties: {
            nama_mahasiswa: {
               type: "string",
               minLength: 1,
            },
            jenis_kelamin: {
               type: "string",
               enum: ["L", "P"],
            },
            tempat_lahir: {
               type: "string",
               minLength: 1,
            },
            tanggal_lahir: {
               type: "string",
               format: "date",
            },
            id_agama: {
               type: "integer",
               minimum: 1,
            },
            nik: {
               type: "string",
               minLength: 16,
               maxLength: 16,
            },
            nisn: {
               type: "string",
               maxLength: 10,
            },
            npwp: {
               type: ["string", "null"],
               maxLength: 16,
            },
            id_negara: {
               type: "object",
               required: ["value", "label"],
               properties: {
                  value: { type: "string", minLength: 1 },
                  label: { type: "string", minLength: 1 },
               },
            },
            jalan: {
               type: "string",
               minLength: 1,
            },
            dusun: {
               type: ["string", "null"],
               maxLength: 60,
            },
            rt: {
               type: ["string", "null"],
               maxLength: 2,
            },
            rw: {
               type: ["string", "null"],
               maxLength: 2,
            },
            kelurahan: {
               type: "string",
               minLength: 1,
               maxLength: 60,
            },
            kode_pos: {
               type: ["string", "null"],
               maxLength: 5,
            },
            id_wilayah: {
               type: "object",
               required: ["value", "label"],
               properties: {
                  value: { type: "string", minLength: 1 },
                  label: { type: "string", minLength: 1 },
               },
            },
            id_jenis_tinggal: {
               type: "integer",
               minimum: 1,
            },
            id_alat_transportasi: {
               type: "integer",
               minimum: 1,
            },
            telepon: {
               type: ["string", "null"],
            },
            handphone: {
               type: "string",
               minLength: 9,
               maxLength: 20,
            },
            email: {
               type: "string",
               format: "email",
               minLength: 1,
            },
            penerima_kps: {
               type: "string",
               enum: ["IYA", "TIDAK"],
            },
            nomor_kps: {
               type: ["string", "null"],
            },
            id_kebutuhan_khusus: {
               type: ["integer", "null"],
            },
            email_campus: {
               type: ["string", "null"],
            },
         },
      },
      ayah: {
         type: "object",
         additionalProperties: false,
         required: [],
         properties: {
            nik: { type: ["string", "null"], maxLength: 16 },
            nama: { type: ["string", "null"] },
            tanggal_lahir: { type: ["string", "null"] },
            id_pendidikan: { type: ["integer", "null"] },
            id_pekerjaan: { type: ["integer", "null"] },
            id_penghasilan: { type: ["integer", "null"] },
            id_kebutuhan_khusus: { type: ["integer", "null"] },
         },
      },
      ibu: {
         type: "object",
         additionalProperties: false,
         required: ["nama"],
         properties: {
            nik: { type: ["string", "null"], maxLength: 16 },
            nama: { type: ["string", "null"] },
            tanggal_lahir: { type: ["string", "null"] },
            id_pendidikan: { type: ["integer", "null"] },
            id_pekerjaan: { type: ["integer", "null"] },
            id_penghasilan: { type: ["integer", "null"] },
            id_kebutuhan_khusus: { type: ["integer", "null"] },
         },
      },
      wali: {
         type: "object",
         additionalProperties: false,
         required: [],
         properties: {
            nama: { type: ["string", "null"] },
            tanggal_lahir: { type: ["string", "null"] },
            id_pendidikan: { type: ["integer", "null"] },
            id_pekerjaan: { type: ["integer", "null"] },
            id_penghasilan: { type: ["integer", "null"] },
         },
      },
   },
}; */

export const schemaBodyStatusSemester = {
   type: "object",
   required: ["id_semester", "id_status_mahasiswa", "id_pembiayaan", "biaya_kuliah_smt", "sks_semester", "id_riwayat_pendidikan"],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      id_semester: { type: "number", minimum: 1 },
      id_status_mahasiswa: { type: "string", minLength: 1 },
      id_pembiayaan: { type: "integer", minimum: 1 },
      biaya_kuliah_smt: { type: "number", minimum: 0 },
      sks_semester: { type: "integer", minimum: 0 },
   },
   if: {
      properties: {
         id_status_mahasiswa: {
            const: "A",
         },
      },
   },
   then: {
      properties: {
         sks_semester: {
            type: "number",
            exclusiveMinimum: 0,
         },
      },
   },
   additionalProperties: false,
};

export const id_riwayat_pendidikan = {
   type: "object",
   required: ["id_riwayat_pendidikan"],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
   },
};

export const id_tahun_kurikulum = {
   type: "object",
   required: ["id_tahun_kurikulum"],
   properties: {
      id_tahun_kurikulum: { type: "string", format: "uuid" },
   },
};

export const id_sistem_kuliah = {
   type: "object",
   required: ["id_sistem_kuliah"],
   properties: {
      id_sistem_kuliah: { type: "string", format: "uuid" },
   },
};

export const id_program_studi = {
   type: "object",
   required: ["id_program_studi"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
   },
};

export const id_krs = {
   type: "object",
   required: ["id_krs"],
   properties: {
      id_krs: { type: "string", format: "uuid" },
   },
};

export const id_krs_detail = {
   type: "object",
   required: ["id_krs_detail"],
   properties: {
      id_krs_detail: { type: "string", format: "uuid" },
   },
};

export const schemaBodyPengisianKRS = {
   type: "object",
   additionalProperties: false,
   required: ["id_riwayat_pendidikan", "krs_detail"],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      krs_detail: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            additionalProperties: false,
            required: ["id_kelas_kuliah", "checked"],
            properties: {
               id_kelas_kuliah: {
                  type: "integer",
                  minimum: 1,
               },
               checked: {
                  type: "boolean",
               },
            },
         },
         contains: {
            type: "object",
            required: ["checked"],
            properties: {
               checked: {
                  const: true,
               },
            },
         },
      },
   },
};

export const id_status_semster = {
   type: "object",
   required: ["id_status_semster"],
   properties: {
      id_status_semster: { type: "string", format: "uuid" },
   },
};

export const payloadFinalisasiMK = {
   type: "object",
   required: ["finalisasi_mk"],
   properties: {
      finalisasi_mk: {
         type: "object",
         required: ["krs_detail"],
         properties: {
            krs_detail: {
               type: "array",
               minItems: 1,
               items: {
                  type: "object",
                  required: ["id", "transkrip"],
                  properties: {
                     id: { type: "string", format: "uuid" },
                     transkrip: { type: "string", enum: ["IYA", "TIDAK"] },
                  },
                  additionalProperties: false,
               },
            },
            matakuliah_konversi: {
               type: "array",
               items: {
                  type: "object",
                  properties: {
                     id: { type: "string", format: "uuid" },
                     transkrip: { type: ["string", "null"], enum: ["IYA", "TIDAK", null] },
                  },
                  additionalProperties: false,
               },
            },
         },
         additionalProperties: false,
      },
   },
   additionalProperties: false,
};

export const id_semester = {
   type: "object",
   required: ["id_semester"],
   properties: {
      id_semester: { type: "number", minimum: 5 },
   },
};

export const payloadSuntingKRS = {
   type: "object",
   required: ["sunting_krs"],
   properties: {
      sunting_krs: {
         type: "object",
         required: ["id_riwayat_pendidikan", "id_semester", "kelas"],
         properties: {
            id_riwayat_pendidikan: { type: "string", format: "uuid" },
            id_semester: { type: "number", minimum: 5 },
            kelas: {
               type: "array",
               minItems: 1,
               items: {
                  type: "object",
                  required: ["checked", "id_kelas_kuliah"],
                  properties: {
                     checked: { type: "boolean" },
                     id_kelas_kuliah: { type: "string", format: "uuid" },
                  },
                  additionalProperties: false,
               },
            },
         },
         additionalProperties: false,
      },
   },
   additionalProperties: false,
};

export interface PayloadSuntingKRS {
   sunting_krs: {
      id_riwayat_pendidikan: string;
      id_semester: number;
      kelas: {
         checked: boolean;
         id_kelas_kuliah: string;
      }[];
   };
}
