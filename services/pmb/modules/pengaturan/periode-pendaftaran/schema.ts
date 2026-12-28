import { paginationQuerySchema } from "../../../common/schema";
import { IsAktifStatusEnum } from "../../../../types/isaktifstatusenum";
import { iya_tidak } from "../../../../types/iya_tidak";
import { proses_seleksi } from "../../../../types/proses_seleksi";

const iyaTidak = { type: "string", enum: Object.values(iya_tidak) };
const iyaTidakNullable = { type: ["string", "null"], enum: [...Object.values(iya_tidak), null] };
const tanggal = { type: "string", format: "date" };
/** Jam `HH:mm` atau `HH:mm:ss`. */
const jam = { type: "string", pattern: "^([01]\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?$" };

export const payloadPeriodePendaftaran = {
   type: "object",
   required: [
      "id_periode",
      "id_gelombang",
      "id_jalur_pendaftaran",
      "id_sistem_kuliah",
      "id_tingkat_pend",
      "status",
      "proses_seleksi",
      "tanggal_mulai",
      "tanggal_berakhir",
      "tanggal_akhir_finalisasi",
      "tanggal_awal_daftar_ulang",
      "tanggal_akhir_daftar_ulang",
      "buka_kip_kuliah",
      "buka_beasiswa",
      "buka_konsentrasi",
      "periode_pembayaran",
   ],
   properties: {
      id_periode: { type: "integer", minimum: 1 },
      id_gelombang: { type: "string", format: "uuid" },
      id_jalur_pendaftaran: { type: "integer", minimum: 1 },
      id_sistem_kuliah: { type: "string", format: "uuid" },
      id_tingkat_pend: { type: "string", format: "uuid" },
      status: { type: "string", enum: Object.values(IsAktifStatusEnum) },
      proses_seleksi: { type: "string", enum: Object.values(proses_seleksi) },
      tanggal_mulai: tanggal,
      tanggal_berakhir: tanggal,
      tanggal_akhir_finalisasi: tanggal,
      tanggal_awal_daftar_ulang: tanggal,
      tanggal_akhir_daftar_ulang: tanggal,
      tanggal_akhir_perbaikan_berkas: { type: ["string", "null"], format: "date" },
      tanggal_pengumuman: { type: ["string", "null"], format: "date" },
      buka_kip_kuliah: iyaTidak,
      buka_beasiswa: iyaTidak,
      buka_konsentrasi: iyaTidak,
      periode_pembayaran: iyaTidak,
      berbayar: iyaTidakNullable,
      khusus_klaim: iyaTidak,
      konsentrasi: iyaTidakNullable,
      penilaian_rapor: iyaTidakNullable,
      prefik_kode_pendaftar: { type: ["string", "null"] },
      jumlah_kode_pendaftar: { type: ["integer", "null"], minimum: 1 },
      jenis_program: {
         type: "array",
         default: [],
         items: {
            type: "object",
            required: ["id_jenis_program", "jumlah_pilihan", "jumlah_pilihan_wajib"],
            properties: {
               id_jenis_program: { type: "string", format: "uuid" },
               jumlah_pilihan: { type: "integer", minimum: 1 },
               jumlah_pilihan_wajib: { type: "integer", minimum: 0 },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_periode_pendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryPeriodePendaftaran = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
   },
};

export const payloadJenisProgramPeriodePendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran", "id_jenis_program", "jumlah_pilihan", "jumlah_pilihan_wajib"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      id_jenis_program: { type: "string", format: "uuid" },
      jumlah_pilihan: { type: "integer", minimum: 1 },
      jumlah_pilihan_wajib: { type: "integer", minimum: 0 },
   },
   additionalProperties: false,
};

/** Tambah beberapa jenis program sekaligus; tiap jenis program punya jumlah pilihan sendiri. */
export const payloadJenisProgramPeriodePendaftaranBulk = {
   type: "object",
   required: ["id_periode_pendaftaran", "jenis_program"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      jenis_program: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_jenis_program", "jumlah_pilihan", "jumlah_pilihan_wajib"],
            properties: {
               id_jenis_program: { type: "string", format: "uuid" },
               jumlah_pilihan: { type: "integer", minimum: 1 },
               jumlah_pilihan_wajib: { type: "integer", minimum: 0 },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_jenis_program_periode_pendaftaran = {
   type: "object",
   required: ["id_jenis_program_periode_pendaftaran"],
   properties: {
      id_jenis_program_periode_pendaftaran: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryJenisProgramPeriodePendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      search: { type: "string" },
   },
};

export const payloadTarifFormulir = {
   type: "object",
   required: ["id_periode_pendaftaran", "id_jenis_program_periode_pendaftaran", "nominal", "tanggal_akhir"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      id_jenis_program_periode_pendaftaran: { type: "string", format: "uuid" },
      nominal: { type: "number", minimum: 0 },
      tanggal_akhir: tanggal,
   },
   additionalProperties: false,
};

/** Tambah tarif beberapa jenis program sekaligus; tiap jenis program punya nominal & tanggal akhir sendiri. */
export const payloadTarifFormulirBulk = {
   type: "object",
   required: ["id_periode_pendaftaran", "tarif_formulir"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      tarif_formulir: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_jenis_program_periode_pendaftaran", "nominal", "tanggal_akhir"],
            properties: {
               id_jenis_program_periode_pendaftaran: { type: "string", format: "uuid" },
               nominal: { type: "number", minimum: 0 },
               tanggal_akhir: tanggal,
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_tarif_formulir = {
   type: "object",
   required: ["id_tarif_formulir"],
   properties: {
      id_tarif_formulir: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryTarifFormulir = {
   type: "object",
   required: ["id_periode_pendaftaran"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
   },
};

export const payloadProgramStudiPendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran", "id_jenis_program_periode_pendaftaran", "id_program_studi", "prefix_nim", "jumlah_urut_nim"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      id_jenis_program_periode_pendaftaran: { type: "string", format: "uuid" },
      id_program_studi: { type: "string", format: "uuid" },
      kuota: { type: ["integer", "null"], minimum: 0 },
      prefix_nim: { type: "integer", minimum: 0 },
      jumlah_urut_nim: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

/** Tambah beberapa program studi sekaligus (boleh lintas jenis program); tiap prodi punya format NIM & kuota sendiri. */
export const payloadProgramStudiPendaftaranBulk = {
   type: "object",
   required: ["id_periode_pendaftaran", "program_studi"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      program_studi: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_jenis_program_periode_pendaftaran", "id_program_studi", "prefix_nim", "jumlah_urut_nim"],
            properties: {
               id_jenis_program_periode_pendaftaran: { type: "string", format: "uuid" },
               id_program_studi: { type: "string", format: "uuid" },
               kuota: { type: ["integer", "null"], minimum: 0 },
               prefix_nim: { type: "integer", minimum: 0 },
               jumlah_urut_nim: { type: "integer", minimum: 1 },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_program_studi_pendaftaran = {
   type: "object",
   required: ["id_program_studi_pendaftaran"],
   properties: {
      id_program_studi_pendaftaran: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryProgramStudiPendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
   },
};

export const payloadSeleksiPendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran", "id_jenis_seleksi", "urutan", "persentase"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      id_jenis_seleksi: { type: "string", format: "uuid" },
      urutan: { type: "integer", minimum: 1 },
      persentase: { type: "number", minimum: 0, maximum: 100 },
   },
   additionalProperties: false,
};

/** Tambah beberapa tahapan seleksi sekaligus; tiap item punya urutan dan bobot sendiri. Jadwal diatur terpisah per jenis program. */
export const payloadSeleksiPendaftaranBulk = {
   type: "object",
   required: ["id_periode_pendaftaran", "seleksi"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      seleksi: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_jenis_seleksi", "urutan", "persentase"],
            properties: {
               id_jenis_seleksi: { type: "string", format: "uuid" },
               urutan: { type: "integer", minimum: 1 },
               persentase: { type: "number", minimum: 0, maximum: 100 },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_seleksi_pendaftaran = {
   type: "object",
   required: ["id_seleksi_pendaftaran"],
   properties: {
      id_seleksi_pendaftaran: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const querySeleksiPendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
   },
};

const jadwalSeleksiItemProperties = {
   id_seleksi_pendaftaran: { type: "string", format: "uuid" },
   id_jenis_program_periode_pendaftaran: { type: "string", format: "uuid" },
   tanggal_mulai: tanggal,
   tanggal_selesai: tanggal,
   jam_mulai: jam,
   jam_selesai: jam,
};

const jadwalSeleksiItemRequired = [
   "id_seleksi_pendaftaran",
   "id_jenis_program_periode_pendaftaran",
   "tanggal_mulai",
   "tanggal_selesai",
   "jam_mulai",
   "jam_selesai",
];

/** Satu jadwal = satu sesi tahapan seleksi untuk satu jenis program (tanggal, jam); ruang diatur di halaman Ruang & Peserta. */
export const payloadJadwalSeleksiPendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran", ...jadwalSeleksiItemRequired],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      ...jadwalSeleksiItemProperties,
   },
   additionalProperties: false,
};

export const payloadJadwalSeleksiPendaftaranBulk = {
   type: "object",
   required: ["id_periode_pendaftaran", "jadwal"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      jadwal: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: jadwalSeleksiItemRequired,
            properties: jadwalSeleksiItemProperties,
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_jadwal_seleksi_pendaftaran = {
   type: "object",
   required: ["id_jadwal_seleksi_pendaftaran"],
   properties: {
      id_jadwal_seleksi_pendaftaran: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryJadwalSeleksiPendaftaran = querySeleksiPendaftaran;

/**
 * Ubah satu kelompok komposisi seleksi (jenis program + jenis seleksi milik baris `:id`):
 * `id_komposisi_seleksi` adalah daftar lengkap komposisi yang dicentang untuk kelompok itu.
 */
export const payloadKomposisiSeleksiPendaftaranKelompok = {
   type: "object",
   required: ["id_periode_pendaftaran", "id_komposisi_seleksi"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      id_komposisi_seleksi: {
         type: "array",
         minItems: 1,
         uniqueItems: true,
         items: { type: "string", format: "uuid" },
      },
   },
   additionalProperties: false,
};

/** Tambah beberapa komposisi seleksi sekaligus (boleh lintas jenis program); tiap item satu pasangan komposisi + jenis seleksi. */
export const payloadKomposisiSeleksiPendaftaranBulk = {
   type: "object",
   required: ["id_periode_pendaftaran", "komposisi_seleksi"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      komposisi_seleksi: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_jenis_program_periode_pendaftaran", "id_komposisi_seleksi", "id_jenis_seleksi"],
            properties: {
               id_jenis_program_periode_pendaftaran: { type: "string", format: "uuid" },
               id_komposisi_seleksi: { type: "string", format: "uuid" },
               id_jenis_seleksi: { type: "string", format: "uuid" },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_komposisi_seleksi_pendaftaran = {
   type: "object",
   required: ["id_komposisi_seleksi_pendaftaran"],
   properties: {
      id_komposisi_seleksi_pendaftaran: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryKomposisiSeleksiPendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
   },
};

export const payloadSyaratPendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran", "id_jenis_syarat_seleksi", "id_syarat_seleksi", "wajib"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      id_jenis_syarat_seleksi: { type: "string", format: "uuid" },
      id_syarat_seleksi: { type: "string", format: "uuid" },
      wajib: iyaTidak,
   },
   additionalProperties: false,
};

/** Tambah beberapa syarat pendaftaran sekaligus (boleh lintas jenis syarat); tiap syarat punya status wajib sendiri. */
export const payloadSyaratPendaftaranBulk = {
   type: "object",
   required: ["id_periode_pendaftaran", "syarat_pendaftaran"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      syarat_pendaftaran: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_jenis_syarat_seleksi", "id_syarat_seleksi", "wajib"],
            properties: {
               id_jenis_syarat_seleksi: { type: "string", format: "uuid" },
               id_syarat_seleksi: { type: "string", format: "uuid" },
               wajib: iyaTidak,
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_syarat_pendaftaran = {
   type: "object",
   required: ["id_syarat_pendaftaran"],
   properties: {
      id_syarat_pendaftaran: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const querySyaratPendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
   },
};

export const payloadKuesionerPendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran", "id_kuesioner_pmb"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      id_kuesioner_pmb: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

/** Tambah beberapa kuesioner PMB sekaligus pada satu periode. */
export const payloadKuesionerPendaftaranBulk = {
   type: "object",
   required: ["id_periode_pendaftaran", "kuesioner"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
      kuesioner: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_kuesioner_pmb"],
            properties: {
               id_kuesioner_pmb: { type: "string", format: "uuid" },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_kuesioner_pendaftaran = {
   type: "object",
   required: ["id_kuesioner_pendaftaran"],
   properties: {
      id_kuesioner_pendaftaran: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const queryKuesionerPendaftaran = {
   type: "object",
   required: ["id_periode_pendaftaran"],
   properties: {
      id_periode_pendaftaran: { type: "string", format: "uuid" },
   },
};
