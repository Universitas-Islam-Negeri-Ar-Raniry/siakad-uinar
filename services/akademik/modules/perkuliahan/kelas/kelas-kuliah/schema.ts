export const id_program_studi = {
   type: "object",
   required: ["id_program_studi"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
   },
};

export const id_tahun_kurikulum = {
   type: "object",
   required: ["id_tahun_kurikulum"],
   properties: {
      id_tahun_kurikulum: { type: "string", format: "uuid" },
   },
};

export const schemaBody = {
   type: "object",
   additionalProperties: false,
   required: [
      "id_periode",
      "id_tahun_kurikulum",
      "id_kurikulum_prodi",
      "id_program_studi",
      "id_matakuliah",
      "nama",
      "id_sistem_kuliah",
      "kapasitas",
      "tanggal_mulai",
      "tanggal_selesai",
      "jumlah_pertemuan",
      "id_lingkup_kelas",
      "id_mode_kelas",
      "is_mbkm",
      "jadwal",
   ],
   properties: {
      id_periode: { type: "integer", minimum: 1 },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      id_kurikulum_prodi: { type: "string", format: "uuid" },
      id_program_studi: { type: "string", format: "uuid" },
      id_matakuliah: { type: "string", format: "uuid" },
      nama: { type: "string", minLength: 1, maxLength: 5 },
      id_sistem_kuliah: { type: "string", format: "uuid" },
      kapasitas: { type: "integer", minimum: 1 },
      tanggal_mulai: { type: "string", format: "date" },
      tanggal_selesai: { type: "string", format: "date" },
      jumlah_pertemuan: { type: "integer", minimum: 1 },
      id_lingkup_kelas: { type: "integer", minimum: 1 },
      id_mode_kelas: { type: "string", minLength: 1 },
      is_mbkm: { type: "string", enum: ["IYA", "TIDAK"] },
      nama_kelas_mbkm: { anyOf: [{ type: "string", minLength: 1 }, { type: "null" }] },
      tanggal_tutup_mbkm: { anyOf: [{ type: "string", format: "date" }, { type: "null" }] },
      jadwal: {
         type: "object",
         additionalProperties: false,
         required: ["id_metode_pembelajaran"],
         properties: {
            id_metode_pembelajaran: { type: "string", format: "uuid" },
            nip_dosen_pengajar: {
               anyOf: [
                  {
                     type: "object",
                     additionalProperties: false,
                     properties: {
                        value: { type: ["string", "null"] },
                        label: { type: ["string", "null"] },
                     },
                  },
                  { type: "null" },
               ],
            },
         },
      },
      roster: {
         type: "object",
         additionalProperties: false,
         properties: {
            id_hari: {
               anyOf: [{ type: "null" }, { type: "integer", minimum: 1 }],
            },
            id_jam_mulai: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
            id_jam_selesai: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
            id_jenis_pertemuan: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
            id_ruang_kuliah: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
         },
      },
      sebaran_prodi: {
         type: "object",
         additionalProperties: false,
         required: ["checkall", "items"],
         properties: {
            checkall: { type: "boolean" },
            items: {
               type: "array",
               items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["id_fakultas", "id_prodi"],
                  properties: {
                     id_fakultas: {
                        type: "boolean",
                     },
                     id_prodi: {
                        anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }],
                     },
                  },
               },
            },
         },
      },
   },
   /* allOf: [
      {
         if: {
            properties: {
               is_mbkm: {
                  const: "IYA",
               },
            },
         },
         then: {
            required: ["nama_kelas_mbkm", "tanggal_tutup_mbkm"],
            properties: { nama_kelas_mbkm: { type: "string", minLength: 1 }, tanggal_tutup_mbkm: { type: "string", format: "date" } },
         },
      },
      {
         if: {
            properties: {
               jadwal: {
                  type: "object",
                  properties: {
                     id_metode_pembelajaran: {
                        const: 1,
                     },
                  },
               },
            },
         },
         then: {
            properties: {
               jadwal: {
                  type: "object",
                  additionalProperties: false,
                  required: ["id_metode_pembelajaran", "nip_dosen_pengajar"],
                  properties: {
                     id_metode_pembelajaran: { type: "string", format: "uuid" },
                     nip_dosen_pengajar: {
                        type: "object",
                        additionalProperties: false,
                        required: ["value", "label"],
                        properties: {
                           value: { type: "string", minLength: 1 },
                           label: { type: "string", minLength: 1 },
                        },
                     },
                  },
               },
            },
         },
      },
      {
         if: {
            properties: {
               jadwal: {
                  type: "object",
                  properties: {
                     id_metode_pembelajaran: {
                        enum: [1, 2],
                     },
                  },
               },
            },
         },
         then: {
            required: ["roster"],
            properties: {
               roster: {
                  type: "object",
                  required: ["id_hari", "id_jam_mulai", "id_jam_selesai", "id_jenis_pertemuan", "id_ruang_kuliah"],
                  properties: {
                     id_hari: { type: "integer", minimum: 1 },
                     id_jam_mulai: { type: "string", format: "uuid" },
                     id_jam_selesai: { type: "string", format: "uuid" },
                     id_jenis_pertemuan: { type: "string", format: "uuid" },
                     id_ruang_kuliah: {
                        type: "object",
                        required: ["value", "label"],
                        properties: {
                           value: { type: "string", format: "uuid" },
                           label: { type: "string", minLength: 1 },
                        },
                     },
                  },
               },
            },
         },
      },
   ], */
};

export const NIPDosen = {
   type: "object",
   required: ["nip_dosen"],
   properties: {
      nip_dosen: { type: "string", minLength: 1 },
   },
};

export const IDPeriode = {
   type: "object",
   required: ["id_periode"],
   properties: {
      id_periode: { type: "integer", minimum: 1, maximum: 99999 },
   },
};

export const id_kelas_kuliah = {
   type: "object",
   required: ["id_kelas_kuliah"],
   properties: {
      id_kelas_kuliah: { type: "string", format: "uuid" },
   },
};

export const id_matakuliah = {
   type: "object",
   required: ["id_matakuliah"],
   properties: {
      id_matakuliah: { type: "string", format: "uuid" },
   },
};

export const id_periode = {
   type: "object",
   required: ["id_periode"],
   properties: {
      id_periode: { type: "integer", minimum: 1 },
   },
};

export const kontrakKuliahSchema = {
   type: "object",
   additionalProperties: false,
   required: ["id_kelas_kuliah"],
   properties: {
      id_kelas_kuliah: { type: "string", format: "uuid" },
      isi_kontrak: { type: ["string", "null"] },
      dokumen: { type: ["string", "null"] },
   },
};

export const jadwalPerkuliahanSchema = {
   type: "object",
   additionalProperties: false,
   required: [
      "id_jam_mulai",
      "id_jam_selesai",
      "id_ruang_kuliah",
      "id_kelas_kuliah",
      "id_jenis_pertemuan",
      "sesi",
      "tanggal",
      "id_kelas_kuliah_dosen_pengajar",
      "status_jadwal",
   ],
   properties: {
      id_jam_mulai: { type: "string", format: "uuid" },
      id_jam_selesai: { type: "string", format: "uuid" },
      id_ruang_kuliah: {
         type: "object",
         additionalProperties: false,
         required: ["value", "label"],
         properties: {
            value: { type: "string", format: "uuid" },
            label: { type: "string", minLength: 1 },
         },
      },
      dosen_pengajar: {
         type: "object",
         additionalProperties: false,
         required: ["value", "label"],
         properties: {
            value: { type: "string", minLength: 1 },
            label: { type: "string", minLength: 1 },
         },
      },
      id_kelas_kuliah: { type: "string", format: "uuid" },
      id_jenis_pertemuan: { type: "string", format: "uuid" },
      sesi: { type: "integer", minimum: 1 },
      tanggal: { type: "string", format: "date" },
      id_kelas_kuliah_dosen_pengajar: { type: "string", format: "uuid" },
      status_jadwal: { type: "string", enum: ["TERJADWAL", "DIMULAI", "SELESAI", "DIGANTI"] },
      rencana_materi: { type: ["string", "null"] },
      realisasi_materi: { type: ["string", "null"] },
   },
};

export const bodySchemaPresensiKelas = {
   type: "object",
   properties: {
      id_kelas_kuliah_jadwal: {
         type: "string",
         format: "uuid",
      },
      status: {
         type: "object",
         propertyNames: { format: "uuid" },
         additionalProperties: {
            type: "string",
            enum: ["TANPA_KETERANGAN", "ALFA", "HADIR", "IZIN", "SAKIT"],
         },
      },
   },
   required: ["id_kelas_kuliah_jadwal", "status"],
   additionalProperties: false,
};

export const bodySchemaNilaiPerkuliahan = {
   type: "object",
   required: ["nilai", "skala_nilai_kurikulum", "id_matakuliah", "id_tahun_kurikulum", "sks", "id_periode"],
   properties: {
      id_matakuliah: { type: "string", format: "uuid" },
      id_tahun_kurikulum: { type: "string", format: "uuid" },
      sks: { type: "number", minimum: 1 },
      id_periode: { type: "number", minimum: 1 },
      nilai: {
         type: "array",
         items: {
            type: "object",
            required: ["id_krs", "id_kelas_kuliah", "krs"],
            properties: {
               id_krs: { type: "string", format: "uuid" },
               id_kelas_kuliah: { type: "string", format: "uuid" },
               nilai_detail: {
                  type: "array",
                  items: {
                     type: "object",
                     properties: {
                        bobot: { type: ["number", "null"] },
                        id_krs_detail: { anyOf: [{ type: "null" }, { type: "string", format: "uuid" }] },
                        id_rencana_evaluasi: { anyOf: [{ type: "null" }, { type: "string", format: "uuid" }] },
                        id_unsur_nilai: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
                        nilai: { type: ["number", "null"] },
                     },
                     additionalProperties: false,
                  },
               },
               krs: {
                  type: "object",
                  required: ["riwayat_pendidikan"],
                  properties: {
                     riwayat_pendidikan: {
                        type: "object",
                        required: ["program_studi", "id"],
                        properties: {
                           id: { type: "number", minimum: 1 },
                           program_studi: {
                              type: "object",
                              required: ["kurikulum_prodi"],
                              properties: {
                                 kurikulum_prodi: {
                                    type: "array",
                                    items: {
                                       type: "object",
                                       required: ["id_tahun_kurikulum", "matakuliah_kurikulum"],
                                       properties: {
                                          id_tahun_kurikulum: { type: "string", format: "uuid" },
                                          matakuliah_kurikulum: {
                                             type: "array",
                                             items: {
                                                type: "object",
                                                required: ["id_matakuliah", "skala_nilai"],
                                                properties: {
                                                   id_matakuliah: { type: "string", format: "uuid" },
                                                   skala_nilai: {
                                                      type: "object",
                                                      required: ["grade"],
                                                      properties: {
                                                         grade: { type: "string", minLength: 1 },
                                                      },
                                                      additionalProperties: false,
                                                   },
                                                },
                                                additionalProperties: false,
                                             },
                                          },
                                       },
                                       additionalProperties: false,
                                    },
                                 },
                              },
                              additionalProperties: false,
                           },
                        },
                        additionalProperties: false,
                     },
                  },
                  additionalProperties: false,
               },
            },
            additionalProperties: false,
         },
      },
      skala_nilai_kurikulum: {
         type: "array",
         items: {
            type: "object",
            required: ["bobot", "nilai_bawah", "nilai_atas", "skala_nilai"],
            properties: {
               bobot: { type: "number" },
               nilai_bawah: { type: "number" },
               nilai_atas: { type: "number" },
               skala_nilai: {
                  type: "object",
                  required: ["grade"],
                  properties: {
                     grade: { type: "string" },
                  },
                  additionalProperties: false,
               },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};
