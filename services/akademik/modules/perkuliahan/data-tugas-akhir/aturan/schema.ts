import { LevelAturanTugasAkhir } from "../../../../../types/level_aturan_tugas_akhir";
import { JenisKomposisiNilaiTa } from "../../../../../types/jenis_komposisi_nilai_ta";

export type DetailKomposisiNilaiKey = "penguji" | "pembimbing";

export interface DetailKomposisiNilai {
   jenis: JenisKomposisiNilaiTa;
   id_unsur_nilai_tugas_akhir: string;
   persentase: number;
}

export interface KomposisiNilai {
   jenis: JenisKomposisiNilaiTa;
   checked: boolean;
   persentase?: number | null;
   penguji?: DetailKomposisiNilai[];
   pembimbing?: DetailKomposisiNilai[];
}

export interface SubmitKomposisiNilaiTugasAkhirPayload {
   id_aturan_tugas_akhir: string;
   komposisi_nilai: KomposisiNilai[];
}

export interface GetAllFilter {
   take: number;
   skip: number;
   search: string;
   level: LevelAturanTugasAkhir;
   id_fakultas?: string;
   id_program_studi: string;
   id_jenis_aktivitas_mahasiswa: number;
   id_periode: number;
}

export const payloadAturan = {
   type: "object",
   required: ["unit", "level", "id_periode", "id_jenis_aktivitas_mahasiswa"],
   properties: {
      unit: { type: "string", minLength: 1 },
      level: { type: "string", enum: ["UNIVERSITAS", "FAKULTAS", "PROGRAM_STUDI"] },
      id_fakultas: {
         anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }],
      },
      id_program_studi: {
         anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }],
      },
      id_periode: { type: "number", minimum: 5 },
      id_jenis_aktivitas_mahasiswa: { type: "integer", minimum: 1 },
   },
   additionalProperties: false,
};

export const id_aturan_tugas_akhir = {
   type: "object",
   required: ["id_aturan_tugas_akhir"],
   properties: {
      id_aturan_tugas_akhir: { type: "string", format: "uuid" },
   },
};

export const id_tahap_aturan_tugas_akhir = {
   type: "object",
   required: ["id_tahap_aturan_tugas_akhir"],
   properties: {
      id_tahap_aturan_tugas_akhir: { type: "string", format: "uuid" },
   },
};

export const id_syarat_tugas_akhir = {
   type: "object",
   required: ["id_syarat_tugas_akhir"],
   properties: {
      id_syarat_tugas_akhir: { type: "string", format: "uuid" },
   },
};

export const payloadDetailTahap = {
   type: "object",
   required: ["id_tahap_tugas_akhir", "apakah_ujian", "id_aturan_tugas_akhir", "urutan"],
   properties: {
      id_tahap_tugas_akhir: { type: "string", format: "uuid" },
      apakah_ujian: { type: "string", enum: ["IYA", "TIDAK"] },
      id_aturan_tugas_akhir: { type: "string", format: "uuid" },
      urutan: { type: "number", minimum: 1 },
   },
   additionalProperties: false,
};

export const payloadSyaratTugasAkhir = {
   type: "object",
   required: ["id_tahap_aturan_tugas_akhir", "id_referensi_tugas_akhir", "upload_berkas", "aktif"],
   properties: {
      id_tahap_aturan_tugas_akhir: { type: "string", format: "uuid" },
      id_referensi_tugas_akhir: { type: "string", format: "uuid" },
      keterangan: { type: ["string", "null"] },
      upload_berkas: { type: "string", enum: ["IYA", "TIDAK"] },
      jumlah_dokumen: { type: ["number", "null"] },
      aktif: { type: "string", enum: ["IYA", "TIDAK"] },
   },
   additionalProperties: false,
};

export const payloadKomposisiNilai = {
   type: "object",
   required: ["id_aturan_tugas_akhir", "komposisi_nilai"],
   properties: {
      id_aturan_tugas_akhir: { type: "string", format: "uuid" },
      komposisi_nilai: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["jenis", "checked"],
            properties: {
               jenis: { type: "string", enum: ["PENGUJI", "PEMBIMBING"] },
               checked: { type: "boolean" },
               persentase: { type: ["number", "null"] },
               penguji: {
                  type: "array",
                  items: {
                     type: "object",
                     required: ["jenis", "id_unsur_nilai_tugas_akhir", "persentase"],
                     properties: {
                        jenis: { type: "string", enum: ["PENGUJI", "PEMBIMBING"] },
                        id_unsur_nilai_tugas_akhir: { type: "string", format: "uuid" },
                        persentase: { type: "number" },
                     },
                     additionalProperties: false,
                  },
               },
               pembimbing: {
                  type: "array",
                  items: {
                     type: "object",
                     required: ["jenis", "id_unsur_nilai_tugas_akhir", "persentase"],
                     properties: {
                        jenis: { type: "string", enum: ["PENGUJI", "PEMBIMBING"] },
                        id_unsur_nilai_tugas_akhir: { type: "string", format: "uuid" },
                        persentase: { type: "number" },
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
};
