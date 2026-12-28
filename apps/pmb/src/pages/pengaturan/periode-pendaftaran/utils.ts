import type { Dispatch, SetStateAction } from "react";
import { IsAktifStatusEnum } from "@/lib/types/isaktifstatusenum";
import { iya_tidak } from "@/lib/types/iya_tidak";
import {
   mapPeriodePendaftaranToFormValues,
   periodePendaftaranFormDefaults,
   transformPeriodePendaftaran,
   type PeriodePendaftaran,
   type PeriodePendaftaranFormValues,
} from "@/lib/types/periode_pendaftaran";
import { proses_seleksi } from "@/lib/types/proses_seleksi";
import { enumToLabel } from "@/lib/utils";

export const endpoint = "/pengaturan/periode-pendaftaran";

/** CRUD jenis program per periode pendaftaran (dipakai pada tab detail). */
export const jenisProgramEndpoint = `${endpoint}/jenis-program`;

/** CRUD tarif formulir per jenis program pada periode pendaftaran (dipakai pada tab detail). */
export const tarifFormulirEndpoint = `${endpoint}/tarif-formulir`;

/** CRUD program studi yang dibuka pada periode pendaftaran (dipakai pada tab detail). */
export const programStudiEndpoint = `${endpoint}/program-studi`;

/** CRUD tahapan seleksi pada periode pendaftaran (dipakai pada tab detail). */
export const seleksiPendaftaranEndpoint = `${endpoint}/seleksi-pendaftaran`;

/** CRUD jadwal tahapan seleksi per jenis program pada periode pendaftaran (dipakai pada tab detail). */
export const jadwalSeleksiPendaftaranEndpoint = `${endpoint}/jadwal-seleksi`;

/** Endpoint CRUD komposisi seleksi per jenis program pada satu periode pendaftaran. */
export const komposisiSeleksiPendaftaranEndpoint = `${endpoint}/komposisi-seleksi`;

/** Endpoint CRUD syarat pendaftaran (syarat seleksi per jenis syarat) pada satu periode pendaftaran. */
export const syaratPendaftaranEndpoint = `${endpoint}/syarat-pendaftaran`;

/** Endpoint CRUD kuesioner PMB yang dipasang pada satu periode pendaftaran. */
export const kuesionerPendaftaranEndpoint = `${endpoint}/kuesioner`;

export type JenisProgramFormValue = {
   id_jenis_program: string;
   jumlah_pilihan: string;
   jumlah_pilihan_wajib: string;
};

type AppDefaultValues = PeriodePendaftaranFormValues & {
   jenis_program: JenisProgramFormValue[];
};

export const emptyJenisProgram: JenisProgramFormValue = { id_jenis_program: "", jumlah_pilihan: "1", jumlah_pilihan_wajib: "1" };

export const defaultValues = {
   ...periodePendaftaranFormDefaults,
   jenis_program: [],
   status: IsAktifStatusEnum.AKTIF,
   buka_kip_kuliah: iya_tidak.TIDAK,
   buka_beasiswa: iya_tidak.TIDAK,
   buka_konsentrasi: iya_tidak.TIDAK,
   periode_pembayaran: iya_tidak.TIDAK,
   berbayar: iya_tidak.TIDAK,
   khusus_klaim: iya_tidak.TIDAK,
   konsentrasi: iya_tidak.TIDAK,
   penilaian_rapor: iya_tidak.TIDAK,
} as AppDefaultValues;

export const transformPayload = ({ jenis_program, ...payload }: AppDefaultValues) => {
   return {
      ...transformPeriodePendaftaran({ ...payload }),
      jenis_program: jenis_program.map((item) => ({
         id_jenis_program: item.id_jenis_program,
         jumlah_pilihan: Number(item.jumlah_pilihan),
         jumlah_pilihan_wajib: Number(item.jumlah_pilihan_wajib),
      })),
   };
};

type NamaOption<TId> = { id: TId; nama: string };
export type KodeNamaOption = { id: string; kode: string; nama: string };

export type KuesionerPmbOption = { id: string; kode: string; pertanyaan: string; jenis_pertanyaan: string; wajib: string | null };

export type RuangKuliahOption = { id: number; kode: string; nama: string | null; kapasitas: string | number };

export type ProgramStudiOption = {
   id: string;
   kode: string;
   nama: string;
   id_jenjang_pend?: string;
   /** Dua digit nomor urut prodi; bagian akhir prefix NIM. */
   nomor_urut?: string | null;
   tingkat_pend?: { jenjang: string } | null;
   fakultas?: { kode: string } | null;
};

export interface ContentOptions {
   periode?: { id_periode: string | number; nama: string }[];
   gelombang?: NamaOption<string>[];
   jalur_pendaftaran?: NamaOption<number>[];
   sistem_kuliah?: NamaOption<number>[];
   tingkat_pend?: { id: string; jenjang: string; keterangan: string | null }[];
   jenis_program?: KodeNamaOption[];
   syarat_seleksi?: KodeNamaOption[];
   jenis_syarat_seleksi?: KodeNamaOption[];
   kuesioner_pmb?: KuesionerPmbOption[];
   jenis_seleksi?: KodeNamaOption[];
   program_studi?: ProgramStudiOption[];
   ruang_kuliah?: RuangKuliahOption[];
   komposisi_seleksi?: KodeNamaOption[];
}

export type JenisProgramRow = {
   id: string;
   id_jenis_program: string;
   jumlah_pilihan: string | number;
   jumlah_pilihan_wajib: string | number;
   jenis_program: KodeNamaOption | null;
};

/** Baris tarif formulir; `nominal` Decimal dikirim API sebagai string, `tanggal_akhir` sebagai ISO date. */
export type TarifFormulirRow = {
   id: string;
   id_periode_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   nominal: string | number;
   tanggal_akhir: string;
   jenis_program_periode_pendaftaran: {
      id: string;
      id_jenis_program: string;
      jenis_program: KodeNamaOption | null;
   } | null;
};

export type TarifFormulirFormValue = {
   id_jenis_program_periode_pendaftaran: string;
   nominal: string;
   tanggal_akhir: string;
};

export const emptyTarifFormulir: TarifFormulirFormValue = { id_jenis_program_periode_pendaftaran: "", nominal: "", tanggal_akhir: "" };

export type SyaratPendaftaranRow = {
   id: string;
   id_periode_pendaftaran?: string;
   id_jenis_syarat_seleksi: string;
   id_syarat_seleksi: string;
   wajib: string;
   jenis_syarat_seleksi: KodeNamaOption | null;
   syarat_seleksi:
      | (KodeNamaOption & {
           tipe_syarat?: string;
           kelompok_syarat?: { id: string; nama: string } | null;
        })
      | null;
};

type SeleksiRow = {
   id: string;
   id_jenis_seleksi: string;
   urutan: string | number;
   persentase: string | number;
   jenis_seleksi: KodeNamaOption | null;
};

/** Baris tabel / respons detail: data periode pendaftaran beserta nama relasinya. */
export type PeriodePendaftaranRow = Omit<
   PeriodePendaftaran,
   | "periode"
   | "gelombang"
   | "jalur_pendaftaran"
   | "sistem_kuliah"
   | "tingkat_pend"
   | "jenis_program_periode_pendaftaran"
   | "syarat_pendaftaran"
> & {
   periode: { id_periode: string | number; nama: string } | null;
   gelombang: NamaOption<string> | null;
   jalur_pendaftaran: (NamaOption<number> & { jenis_pendaftaran?: NamaOption<number> | null }) | null;
   sistem_kuliah: NamaOption<number> | null;
   tingkat_pend: { id: string; jenjang: string; keterangan: string | null } | null;
   jenis_program_periode_pendaftaran: JenisProgramRow[];
   syarat_pendaftaran: SyaratPendaftaranRow[];
   seleksi_pendaftaran: SeleksiRow[];
};

export const mapDetailToFormValues = (content: PeriodePendaftaranRow): AppDefaultValues => ({
   ...defaultValues,
   ...mapPeriodePendaftaranToFormValues(content),
   jenis_program: (content.jenis_program_periode_pendaftaran ?? []).map((item) => ({
      id_jenis_program: item.id_jenis_program,
      jumlah_pilihan: String(item.jumlah_pilihan ?? ""),
      jumlah_pilihan_wajib: String(item.jumlah_pilihan_wajib ?? ""),
   })),
});

export const optionsStatus = Object.values(IsAktifStatusEnum).map((value) => ({
   value,
   label: enumToLabel(value),
}));

export const optionsProsesSeleksi = Object.values(proses_seleksi).map((value) => ({
   value,
   label: value === proses_seleksi.ODS ? "ODS" : enumToLabel(value),
}));

/** Field bertipe IYA/TIDAK yang ditampilkan sebagai pilihan centang pada form. */
export const opsiPendaftaranFields = [
   {
      name: "buka_kip_kuliah",
      label: "Buka KIP Kuliah",
      keterangan: "Aktifkan jika pendaftar dapat mengajukan KIP Kuliah pada periode ini.",
   },
   { name: "buka_beasiswa", label: "Buka Beasiswa", keterangan: "Aktifkan jika periode pendaftaran ini menyediakan program beasiswa." },
   { name: "buka_konsentrasi", label: "Buka Konsentrasi", keterangan: "Aktifkan jika pendaftar harus memilih konsentrasi prodi." },
   { name: "periode_pembayaran", label: "Periode Pembayaran", keterangan: "Aktifkan jika terdapat pembayaran biaya pendaftaran." },
   { name: "berbayar", label: "Berbayar", keterangan: "Aktifkan jika pendaftaran pada periode ini dikenakan biaya." },
   {
      name: "khusus_klaim",
      label: "Khusus klaim (jalur nasional)",
      keterangan: "Aktifkan jika peserta lulus seleksi nasional diimpor dari Excel dan mengklaim datanya sendiri, tanpa seleksi di sini.",
   },
   { name: "konsentrasi", label: "Konsentrasi", keterangan: "Aktifkan jika periode ini menggunakan konsentrasi prodi." },
   { name: "penilaian_rapor", label: "Penilaian Rapor", keterangan: "Aktifkan jika seleksi menggunakan penilaian nilai rapor." },
] as const satisfies ReadonlyArray<{ name: keyof AppDefaultValues; label: string; keterangan: string }>;

export const defaultParams = {
   search: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

/** Baris program studi pendaftaran; kolom Decimal (`kuota`, `prefix_nim`, `jumlah_urut_nim`) dikirim API sebagai string. */
export type ProgramStudiPendaftaranRow = {
   id: string;
   id_periode_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   id_program_studi: string;
   kuota: string | number | null;
   prefix_nim: string | number;
   jumlah_urut_nim: string | number;
   program_studi: ProgramStudiOption | null;
   jenis_program_periode_pendaftaran: {
      id: string;
      id_jenis_program: string;
      jenis_program: KodeNamaOption | null;
   } | null;
};

export type ProgramStudiPendaftaranFormValue = {
   id_jenis_program_periode_pendaftaran: string;
   id_program_studi: string;
   kuota: string;
   prefix_nim: string;
   jumlah_urut_nim: string;
};

export const emptyProgramStudiPendaftaran: ProgramStudiPendaftaranFormValue = {
   id_jenis_program_periode_pendaftaran: "",
   id_program_studi: "",
   kuota: "",
   prefix_nim: "",
   jumlah_urut_nim: "",
};

/** Jenis seleksi beserta penanda apakah pelaksanaannya memakai ruang. */
export type JenisSeleksiRingkas = KodeNamaOption & { menggunakan_ruangan?: string };

/** Baris tahapan seleksi; Decimal dikirim API sebagai string. Jadwal ada di `JadwalSeleksiPendaftaranRow`. */
export type SeleksiPendaftaranRow = {
   id: string;
   id_periode_pendaftaran: string;
   id_jenis_seleksi: string;
   urutan: string | number;
   persentase: string | number;
   jenis_seleksi: JenisSeleksiRingkas | null;
   _count?: { jadwal_seleksi_pendaftaran: number };
};

export type SeleksiPendaftaranFormValue = {
   id_jenis_seleksi: string;
   urutan: string;
   persentase: string;
};

export const emptySeleksiPendaftaran: SeleksiPendaftaranFormValue = {
   id_jenis_seleksi: "",
   urutan: "",
   persentase: "0",
};

/** Baris jadwal seleksi: satu sesi tahapan seleksi untuk satu jenis program; tanggal & jam sebagai ISO string. */
export type JadwalSeleksiPendaftaranRow = {
   id: string;
   id_periode_pendaftaran: string;
   id_seleksi_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   tanggal_mulai: string;
   tanggal_selesai: string;
   jam_mulai: string;
   jam_selesai: string;
   seleksi_pendaftaran: {
      id: string;
      urutan: string | number;
      persentase: string | number;
      jenis_seleksi: JenisSeleksiRingkas | null;
   } | null;
   jenis_program_periode_pendaftaran: { id: string; jenis_program: KodeNamaOption | null } | null;
   /** Nama ruang jadwal digabung ", " sesuai urutan pengisian; null bila belum diatur di halaman Ruang & Peserta. */
   ruang: string | null;
};

export type JadwalSeleksiPendaftaranFormValue = {
   id_seleksi_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   tanggal_mulai: string;
   tanggal_selesai: string;
   jam_mulai: string;
   jam_selesai: string;
};

export const emptyJadwalSeleksiPendaftaran: JadwalSeleksiPendaftaranFormValue = {
   id_seleksi_pendaftaran: "",
   id_jenis_program_periode_pendaftaran: "",
   tanggal_mulai: "",
   tanggal_selesai: "",
   jam_mulai: "",
   jam_selesai: "",
};

/** Jam `HH:mm` dari nilai kolom `@db.Time` (ISO `1970-01-01THH:mm:ss.000Z`) atau string `HH:mm:ss`. */
export const toJam = (value?: string | null) => {
   if (!value) return "";

   return value.includes("T") ? value.slice(11, 16) : value.slice(0, 5);
};

export type KomposisiSeleksiPendaftaranRow = {
   id: string;
   id_periode_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   id_komposisi_seleksi: string;
   id_jenis_seleksi: string;
   jenis_program_periode_pendaftaran: {
      id: string;
      id_jenis_program: string;
      jenis_program: KodeNamaOption | null;
   } | null;
   komposisi_seleksi: KodeNamaOption | null;
   jenis_seleksi: KodeNamaOption | null;
};

export type SyaratPendaftaranFormValue = {
   id_jenis_syarat_seleksi: string;
   id_syarat_seleksi: string;
   wajib: string;
};

export const emptySyaratPendaftaran: SyaratPendaftaranFormValue = {
   id_jenis_syarat_seleksi: "",
   id_syarat_seleksi: "",
   wajib: iya_tidak.IYA,
};

export const optionsWajibSyarat = Object.values(iya_tidak).map((value) => ({ value, label: enumToLabel(value) }));

export type KuesionerPendaftaranRow = {
   id: string;
   id_periode_pendaftaran: string;
   id_kuesioner_pmb: string;
   kuesioner_pmb: KuesionerPmbOption | null;
};

export type KuesionerPendaftaranFormValue = {
   id_kuesioner_pmb: string;
};

export const emptyKuesionerPendaftaran: KuesionerPendaftaranFormValue = {
   id_kuesioner_pmb: "",
};
