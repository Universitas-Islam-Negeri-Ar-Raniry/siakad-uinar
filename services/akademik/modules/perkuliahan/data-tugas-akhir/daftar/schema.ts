export interface GetAllFilter {
   /** Prodi yang boleh dilihat operator. */
   cakupan?: string[];
   take: number;
   skip: number;
   search: string;
}

export interface GetOptionsFormsTahapFilter {
   /** Mahasiswa yang dipilih saat menambah. */
   id_riwayat_pendidikan?: string;
   /** Tugas akhir yang sedang diubah; didahulukan karena aturannya sudah melekat. */
   id_tugas_akhir?: string;
}

export const queryOptionsFormsTahap = {
   type: "object",
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      id_tugas_akhir: { type: "string", format: "uuid" },
   },
   anyOf: [{ required: ["id_riwayat_pendidikan"] }, { required: ["id_tugas_akhir"] }],
};

export const id_program_studi = {
   type: "object",
   required: ["id_program_studi"],
   properties: {
      id_program_studi: { type: "string", format: "uuid" },
   },
};

export const payloadTugasAkhir = {
   type: "object",
   required: [
      "id_riwayat_pendidikan",
      "judul",
      "topik",
      "tanggal_pengajuan",
      "tanggal_mulai",
      "id_periode_mulai",
      "id_tahap_aturan_tugas_akhir",
      "status",
   ],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      judul: { type: "string", minLength: 1 },
      judul_en: { type: ["string", "null"] },
      topik: { type: "string", minLength: 1 },
      topik_en: { type: ["string", "null"] },
      tanggal_pengajuan: { type: "string", format: "date" },
      tanggal_mulai: { type: "string", format: "date" },
      tanggal_sk: { anyOf: [{ type: "string", format: "date" }, { type: "null" }] },
      id_periode_mulai: { type: "number", minimum: 5 },
      id_tahap_aturan_tugas_akhir: { type: "string", format: "uuid" },
      abstrak: { type: ["string", "null"] },
      tanggal_selesai: {
         anyOf: [{ type: "string", format: "date" }, { type: "null" }],
      },
      nomor_sk: { type: ["string", "null"] },
      id_periode_selesai: {
         anyOf: [{ type: "number", minimum: 5 }, { type: "null" }],
      },
      status: { type: "string", enum: ["AKTIF", "SELESAI", "TIDAK_AKTIF"] },
      link_berkas_tugas_akhir: { type: ["string", "null"] },
   },
   additionalProperties: false,
};

export const id_tugas_akhir = {
   type: "object",
   required: ["id_tugas_akhir"],
   properties: {
      id_tugas_akhir: { type: "string", format: "uuid" },
   },
};

export const queryBerkasSyaratUjian = {
   type: "object",
   required: ["id_tugas_akhir", "id_syarat_tugas_akhir"],
   properties: {
      id_tugas_akhir: { type: "string", format: "uuid" },
      id_syarat_tugas_akhir: { type: "string", format: "uuid" },
   },
};

export const id_dosen_pembimbing_ta = {
   type: "object",
   required: ["id_dosen_pembimbing_ta"],
   properties: {
      id_dosen_pembimbing_ta: { type: "string", format: "uuid" },
   },
};

export const payloadSubmitPembimbing = {
   type: "object",
   required: ["nip", "nama", "id_tugas_akhir", "pembimbing_ke"],
   properties: {
      nip: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      id_tugas_akhir: { type: "string", format: "uuid" },
      pembimbing_ke: { type: "number", minimum: 1 },
   },
   additionalProperties: false,
};

export const payloadBimbingan = {
   type: "object",
   required: ["id_tugas_akhir", "id_dosen_pembimbing_ta", "topik", "tanggal_bimbingan", "disetujui"],
   properties: {
      id_tugas_akhir: { type: "string", format: "uuid" },
      id_dosen_pembimbing_ta: { type: "string", format: "uuid" },
      topik: { type: "string", minLength: 1 },
      tanggal_bimbingan: { type: "string", format: "date" },
      disetujui: { type: "string", enum: ["IYA", "TIDAK"] },
      deskripsi: { type: ["string", "null"] },
      link_pendukung: { type: ["string", "null"] },
      file_lampiran: { type: ["object", "null"] },
   },
   additionalProperties: false,
};

/** Keputusan yang tampil di layar pemeriksa saat ia memutuskan. */
const sebelumnya = {
   type: "object",
   required: ["nilai", "catatan"],
   properties: {
      nilai: { type: ["string", "null"], enum: ["IYA", "TIDAK", null] },
      catatan: { type: ["string", "null"] },
   },
   additionalProperties: false,
};

const bimbinganSebelumnya = {
   ...sebelumnya,
   required: [...sebelumnya.required, "diperbarui"],
   properties: { ...sebelumnya.properties, diperbarui: { type: ["string", "null"], format: "date-time" } },
};

export const payloadUbahBimbingan = {
   ...payloadBimbingan,
   required: [...payloadBimbingan.required, "sebelumnya"],
   properties: { ...payloadBimbingan.properties, sebelumnya: bimbinganSebelumnya },
};

export const id_konsultasi_bimbingan_ta = {
   type: "object",
   required: ["id_konsultasi_bimbingan_ta"],
   properties: {
      id_konsultasi_bimbingan_ta: { type: "string", format: "uuid" },
   },
};

export const file_lampiran = {
   type: "object",
   required: ["file_lampiran"],
   properties: {
      file_lampiran: { type: "string", minLength: 1 },
   },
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

export const id_jenis_aktivitas_mahasiswa = {
   type: "object",
   required: ["id_jenis_aktivitas_mahasiswa"],
   properties: {
      id_jenis_aktivitas_mahasiswa: { type: "integer", minimum: 1 },
   },
};

const keputusan = {
   keputusan: { type: "string", enum: ["SETUJU", "TOLAK", "BATAL"] },
   catatan: { type: ["string", "null"], maxLength: 2000 },
   sebelumnya,
};

export const payloadKeputusanBimbingan = {
   type: "object",
   required: ["keputusan", "sebelumnya"],
   properties: { ...keputusan, sebelumnya: bimbinganSebelumnya },
   additionalProperties: false,
};

export const payloadLampiranSyaratUjian = {
   type: "object",
   required: ["id_tugas_akhir", "id_syarat_tugas_akhir", "file_name", "keputusan", "sebelumnya"],
   properties: {
      id_tugas_akhir: { type: "string", format: "uuid" },
      id_syarat_tugas_akhir: { type: "string", format: "uuid" },
      file_name: { type: "string", minLength: 1 },
      ...keputusan,
   },
   additionalProperties: false,
};

export const keyword = {
   type: "object",
   required: ["keyword"],
   properties: {
      keyword: { type: "string", minLength: 1 },
   },
};

export const payloadJadwalUjian = {
   type: "object",
   required: [
      "id_tugas_akhir",
      "tanggal_ujian",
      "id_tahap_aturan_tugas_akhir",
      "jenis_ruangan",
      "mengulang",
      "waktu_mulai",
      "waktu_selesai",
      "dosen_penguji",
   ],
   properties: {
      id_tugas_akhir: { type: "string", format: "uuid" },
      tanggal_ujian: { type: "string", format: "date" },
      id_tahap_aturan_tugas_akhir: { type: "string", format: "uuid" },
      jenis_ruangan: { type: "string", enum: ["LURING", "DARING"] },
      id_ruang_kuliah: { type: ["string", "null"] },
      mengulang: { type: "string", enum: ["IYA", "TIDAK"] },
      url_ujian: { type: ["string", "null"] },
      waktu_mulai: { type: "string", format: "uuid" },
      waktu_selesai: { type: "string", format: "uuid" },
      dosen_penguji: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["nip", "nama", "penguji_ke"],
            properties: {
               nip: { type: "string", minLength: 1 },
               nama: { type: "string", minLength: 1 },
               penguji_ke: { type: "number", minimum: 1 },
            },
            additionalProperties: false,
         },
      },
   },
   allOf: [
      {
         if: {
            required: ["jenis_ruangan"],
            properties: {
               jenis_ruangan: {
                  const: "LURING",
               },
            },
         },
         then: {
            required: ["id_ruang_kuliah"],
            properties: {
               id_ruang_kuliah: { type: "string", format: "uuid" },
            },
         },
      },
      {
         if: {
            required: ["jenis_ruangan"],
            properties: {
               jenis_ruangan: {
                  const: "DARING",
               },
            },
         },
         then: {
            required: ["url_ujian"],
            properties: {
               url_ujian: { type: "string", minLength: 1 },
            },
         },
      },
   ],
   additionalProperties: false,
};

export const id_jadwal_ujian_ta = {
   type: "object",
   required: ["id_jadwal_ujian_ta"],
   properties: {
      id_jadwal_ujian_ta: { type: "integer", minimum: 1 },
   },
};

export const id_dosen_penguji_ta = {
   type: "object",
   required: ["id_dosen_penguji_ta"],
   properties: {
      id_dosen_penguji_ta: { type: "string", format: "uuid" },
   },
};

export interface ParamsFilterNilaiAkhir {
   id_program_studi: string;
   id_fakultas: string;
   id_jenis_aktivitas_mahasiswa: number;
   id_tugas_akhir: string;
}

export const payloadNilaiAkhir = {
   type: "object",
   required: ["id_tugas_akhir", "nilai_akhir"],
   properties: {
      id_tugas_akhir: { type: "string", format: "uuid" },
      nilai_akhir: {
         type: "object",
         required: [
            "pembimbing",
            "penguji",
            "id_jenis_aktivitas_mahasiswa",
            "id_riwayat_pendidikan",
            "id_tahun_kurikulum",
            "id_program_studi",
         ],
         properties: {
            id_jenis_aktivitas_mahasiswa: { type: "integer", minimum: 1 },
            id_riwayat_pendidikan: { type: "string", format: "uuid" },
            id_tahun_kurikulum: { type: "string", format: "uuid" },
            id_program_studi: { type: "string", format: "uuid" },
            penguji: {
               type: "array",
               items: {
                  type: "object",
                  required: ["dosen_penilai"],
                  properties: {
                     dosen_penilai: {
                        type: "array",
                        items: {
                           type: "object",
                           required: ["nilai_dosen"],
                           properties: {
                              nilai_dosen: {
                                 type: "object",
                                 required: ["id_dosen_penguji_ta", "id_komposisi_nilai_tugas_akhir", "nilai", "persentase"],
                                 properties: {
                                    id_dosen_penguji_ta: { type: "string", format: "uuid" },
                                    id_komposisi_nilai_tugas_akhir: { type: "string", format: "uuid" },
                                    nilai: {
                                       anyOf: [{ type: "null" }, { type: "number", minimum: 0 }],
                                    },
                                    persentase: {
                                       anyOf: [{ type: "null" }, { type: "number", minimum: 0 }],
                                    },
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
            pembimbing: {
               type: "array",
               items: {
                  type: "object",
                  required: ["dosen_penilai"],
                  properties: {
                     dosen_penilai: {
                        type: "array",
                        items: {
                           type: "object",
                           required: ["nilai_dosen"],
                           properties: {
                              nilai_dosen: {
                                 type: "object",
                                 required: ["id_dosen_pembimbing_ta", "id_komposisi_nilai_tugas_akhir", "nilai", "persentase"],
                                 properties: {
                                    id_dosen_pembimbing_ta: { type: "string", format: "uuid" },
                                    id_komposisi_nilai_tugas_akhir: { type: "string", format: "uuid" },
                                    nilai: {
                                       anyOf: [{ type: "null" }, { type: "number", minimum: 0 }],
                                    },
                                    persentase: {
                                       anyOf: [{ type: "null" }, { type: "number", minimum: 0 }],
                                    },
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
};

export interface PayloadNilaiAkhir {
   id_tugas_akhir: string;
   nilai_akhir: NilaiAkhir;
}

export interface NilaiAkhir {
   penguji: PenilaianPenguji[];
   pembimbing: PenilaianPembimbing[];
   id_jenis_aktivitas_mahasiswa: number;
   id_riwayat_pendidikan: string;
   id_tahun_kurikulum: string;
   id_program_studi: string;
}

export interface PenilaianPenguji {
   dosen_penilai: DosenPenilaiPenguji[];
}

export interface DosenPenilaiPenguji {
   nilai_dosen: NilaiDosenPenguji;
}

export interface NilaiDosenPenguji {
   id_dosen_penguji_ta: string;
   id_komposisi_nilai_tugas_akhir: string;
   nilai: number | null;
   persentase: number | null;
}

export interface PenilaianPembimbing {
   dosen_penilai: DosenPenilaiPembimbing[];
}

export interface DosenPenilaiPembimbing {
   nilai_dosen: NilaiDosenPembimbing;
}

export interface NilaiDosenPembimbing {
   id_dosen_pembimbing_ta: string;
   id_komposisi_nilai_tugas_akhir: string;
   nilai: number | null;
   persentase: number | null;
}
