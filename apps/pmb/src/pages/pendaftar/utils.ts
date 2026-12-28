import { useGetQuery } from "@/hooks/use-get-query";
import { iya_tidak, type IyaTidak } from "@/lib/types/iya_tidak";
import { jenis_golongan_darah } from "@/lib/types/jenis_golongan_darah";
import { JenisKelamin, type Jeniskelamin } from "@/lib/types/jeniskelamin";
import { pendaftarFormDefaults, transformPendaftar, type Pendaftar, type PendaftarFormValues } from "@/lib/types/pendaftar";
import { enumToLabel, joinNullable, omitKeys } from "@/lib/utils";
import { defaultParams, type Params } from "./component/params-dari-url";
import { useDeferredValue, useMemo, useState, type Dispatch, type SetStateAction } from "react";

export const endpoint = "/pendaftar";

/** CRUD pilihan program studi pendaftar (dipakai pada tab detail). */
export const pilihanProgramStudiEndpoint = `${endpoint}/pilihan-program-studi`;
export const keluargaEndpoint = `${endpoint}/keluarga`;
export const pendidikanEndpoint = `${endpoint}/pendidikan`;

export type OptionItem = { value: string; label: string };

type NamaOption<TId> = { id: TId; nama: string };

/** Kecamatan beserta induknya (kabupaten/kota, provinsi), sesuai `selectWilayah` di backend. */
export type WilayahItem = {
   id: string;
   nama: string;
   wilayah?: { nama: string; wilayah?: { nama: string } | null } | null;
};

/** Ringkasan periode pendaftaran yang ikut pada baris tabel dan detail pendaftar. */
export type PeriodeRingkas = {
   id: string;
   tanggal_mulai: string;
   tanggal_berakhir: string;
   periode: { id_periode: string | number; nama: string } | null;
   gelombang: NamaOption<string> | null;
   jalur_pendaftaran: NamaOption<number> | null;
   sistem_kuliah?: NamaOption<number> | null;
};

/** Jenis program yang dibuka pada suatu periode pendaftaran. */
export type JenisProgramPeriodeRingkas = {
   id: string;
   /** Batas maksimal dan minimal pilihan program studi; Decimal dikirim sebagai string. */
   jumlah_pilihan?: string | number;
   jumlah_pilihan_wajib?: string | number;
   jenis_program: { id: string; nama: string } | null;
};

export const labelJenisProgram = (item?: JenisProgramPeriodeRingkas | null) => item?.jenis_program?.nama ?? "";

export type KebutuhanKhususPendaftarRingkas = { kebutuhan_khusus: NamaOption<number> | null };

export type PendaftarRow = {
   id: string;
   foto_ada: boolean;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   jenis_kelamin: Jeniskelamin;
   nik: string;
   nisn: string;
   email: string;
   handphone: string | null;
   tanggal_daftar: string;
   aktif: IyaTidak;
   finalisasi_data: IyaTidak;
   id_periode_pendaftaran: string;
   periode_pendaftaran: PeriodeRingkas | null;
   jenis_program_periode_pendaftaran: JenisProgramPeriodeRingkas | null;
   kebutuhan_khusus: IyaTidak;
   kebutuhan_khusus_pendaftar: KebutuhanKhususPendaftarRingkas[];
   status_bayar_formulir?: IyaTidak;
   /** Hanya ada di respons daftar pendaftar. */
   status_verifikasi_berkas?: StatusVerifikasiBerkas;
};

export type StatusVerifikasiBerkas = "BELUM_FINALISASI" | "PERLU_VERIFIKASI" | "MENUNGGU_PERBAIKAN" | "TERVERIFIKASI";

export const labelStatusVerifikasiBerkas: Record<StatusVerifikasiBerkas, string> = {
   BELUM_FINALISASI: "Belum finalisasi",
   PERLU_VERIFIKASI: "Perlu verifikasi",
   MENUNGGU_PERBAIKAN: "Menunggu perbaikan",
   TERVERIFIKASI: "Terverifikasi",
};

export type StatusTagihanFormulir = "BELUM" | "LUNAS" | "KEDALUWARSA";

export type TagihanFormulir = {
   nominal: number | string;
   batas_bayar: string | null;
   nomor_tagihan: string | null;
   status: StatusTagihanFormulir;
};

export const tagihanFormulirEndpoint = (idPendaftar: string) => `${endpoint}/${idPendaftar}/tagihan-formulir/lunas`;

export type PendaftarDetail = Omit<
   Pendaftar,
   "agama" | "alat_transportasi" | "jas_almamater" | "jenis_tinggal" | "negara" | "periode_pendaftaran" | "suku" | "wilayah"
> & {
   periode_pendaftaran: PeriodeRingkas | null;
   agama: NamaOption<number> | null;
   negara: NamaOption<string> | null;
   wilayah: WilayahItem | null;
   jenis_tinggal: NamaOption<number> | null;
   alat_transportasi: NamaOption<number> | null;
   jas_almamater: { id: number; kode: string; nama: string } | null;
   suku: NamaOption<number> | null;
   jenis_program_periode_pendaftaran: JenisProgramPeriodeRingkas | null;
   kebutuhan_khusus_pendaftar: KebutuhanKhususPendaftarRingkas[];
   tagihan_formulir?: TagihanFormulir | null;
   foto: {
      ada: boolean;
      mime_type: string | null;
      diperbarui: string | null;
      status_verifikasi: "MENUNGGU" | "VALID" | "TIDAK_VALID" | null;
      catatan_verifikasi: string | null;
      diverifikasi_oleh: string | null;
      diverifikasi_pada: string | null;
   } | null;
};

export type PeriodePendaftaranOption = {
   id: string;
   status: string;
   tanggal_mulai: string;
   tanggal_berakhir: string;
   prefik_kode_pendaftar: string | null;
   jumlah_kode_pendaftar: string | number | null;
   periode: { nama: string } | null;
   gelombang: { nama: string } | null;
   jalur_pendaftaran: { nama: string } | null;
   jenis_program_periode_pendaftaran: JenisProgramPeriodeRingkas[];
};

export interface ContentOptions {
   periode_pendaftaran?: PeriodePendaftaranOption[];
   agama?: NamaOption<number>[];
   negara?: NamaOption<string>[];
   jenis_tinggal?: NamaOption<number>[];
   alat_transportasi?: NamaOption<number>[];
   jas_almamater?: { id: number; kode: string; nama: string }[];
   suku?: NamaOption<number>[];
   kebutuhan_khusus?: NamaOption<number>[];
   jenjang_pend?: NamaOption<number>[];
   pekerjaan?: { id: number; nama: string | null }[];
   penghasilan?: { id: number; nama: string | null }[];
}

/** Label periode: "periode · gelombang · jalur". */
type NamaRelasi = { nama: string } | null;
export const labelPeriode = (item?: { periode: NamaRelasi; gelombang: NamaRelasi; jalur_pendaftaran: NamaRelasi } | null) =>
   [item?.periode?.nama, item?.gelombang?.nama, item?.jalur_pendaftaran?.nama].filter(Boolean).join(" · ");

/** Label kecamatan lengkap: kecamatan - kabupaten/kota - provinsi. */
/** Nama jenis kebutuhan khusus pendaftar, dipisah koma. */
export const labelKebutuhanKhusus = (items?: KebutuhanKhususPendaftarRingkas[]) =>
   (items ?? [])
      .map((item) => item.kebutuhan_khusus?.nama)
      .filter(Boolean)
      .join(", ");

export const labelWilayah = (wilayah?: WilayahItem | null) =>
   joinNullable(wilayah?.nama, wilayah?.wilayah?.nama, wilayah?.wilayah?.wilayah?.nama);

/**
 * Pencarian kecamatan (minimal 3 huruf) melalui `${endpoint}/cari-wilayah`.
 * Wilayah terpilih ikut dimasukkan agar tetap tampil dan lolos validasi saat ubah.
 */
export const useWilayahOptions = (selected?: WilayahItem | null) => {
   const [cariWilayah, setCariWilayah] = useState("");
   const deferredCariWilayah = useDeferredValue(cariWilayah);

   const { results, isLoading } = useGetQuery<WilayahItem>({
      endpoint: `${endpoint}/cari-wilayah`,
      params: { query: deferredCariWilayah },
      enabled: deferredCariWilayah.trim().length >= 3,
      usePagination: false,
   });

   const optionsWilayah = useMemo<OptionItem[]>(
      () =>
         [...(selected ? [selected] : []), ...results]
            .filter((item, index, list) => list.findIndex((other) => other.id === item.id) === index)
            .map((item) => ({ value: item.id, label: labelWilayah(item) })),
      [selected, results],
   );

   return { optionsWilayah, isLoadingWilayah: isLoading, setCariWilayah };
};

/** `id_kebutuhan_khusus`: jenis kebutuhan khusus terpilih (disimpan ke `kebutuhan_khusus_pendaftar`). */
export type AppDefaultValues = PendaftarFormValues & { id_kebutuhan_khusus: string[] };

export const defaultValues: AppDefaultValues = {
   ...pendaftarFormDefaults,
   penerima_kps: iya_tidak.TIDAK,
   kebutuhan_khusus: iya_tidak.TIDAK,
   id_kebutuhan_khusus: [],
   aktif: iya_tidak.IYA,
   finalisasi_data: iya_tidak.TIDAK,
};

/**
 * `kode_pendaftar` dan `tanggal_daftar` diisi server; nomor KPS hanya dikirim untuk penerima KPS,
 * jenis kebutuhan khusus hanya untuk pendaftar berkebutuhan khusus.
 */
const toPayload = (value: AppDefaultValues) => ({
   ...transformPendaftar({
      ...omitKeys(value, ["kode_pendaftar", "tanggal_daftar", "id_kebutuhan_khusus"]),
      nomor_kps: value.penerima_kps === iya_tidak.IYA ? value.nomor_kps : "",
   }),
   id_kebutuhan_khusus: value.kebutuhan_khusus === iya_tidak.IYA ? value.id_kebutuhan_khusus.map(Number) : [],
});

export const transformCreatePayload = (value: AppDefaultValues) => toPayload(value);

/** Periode pendaftaran dan jenis program tidak bisa diubah setelah pendaftar dibuat. */
export const transformUpdatePayload = (value: AppDefaultValues) =>
   omitKeys(toPayload(value), ["id_periode_pendaftaran", "id_jenis_program_periode_pendaftaran"]);

export const optionsJenisKelamin: OptionItem[] = [
   { value: JenisKelamin.L, label: "Laki-laki" },
   { value: JenisKelamin.P, label: "Perempuan" },
];

export const labelJenisKelamin = (value?: string | null) => optionsJenisKelamin.find((item) => item.value === value)?.label;

export const optionsGolonganDarah: OptionItem[] = Object.values(jenis_golongan_darah).map((value) => ({
   value,
   label: value === jenis_golongan_darah.TIDAK_TAHU ? "Tidak tahu" : value,
}));

export const optionsIyaTidak: OptionItem[] = Object.values(iya_tidak).map((value) => ({ value, label: enumToLabel(value) }));

export const optionsFilterAktif: OptionItem[] = [
   { value: iya_tidak.IYA, label: "Aktif" },
   { value: iya_tidak.TIDAK, label: "Tidak aktif" },
];

export const optionsFilterFinalisasi: OptionItem[] = [
   { value: iya_tidak.IYA, label: "Sudah finalisasi" },
   { value: iya_tidak.TIDAK, label: "Belum finalisasi" },
];

export const optionsFilterBayarFormulir: OptionItem[] = [
   { value: iya_tidak.IYA, label: "Sudah bayar formulir" },
   { value: iya_tidak.TIDAK, label: "Belum bayar formulir" },
];

export const optionsFilterVerifikasiBerkas: OptionItem[] = (Object.keys(labelStatusVerifikasiBerkas) as StatusVerifikasiBerkas[]).map(
   (value) => ({ value, label: labelStatusVerifikasiBerkas[value] }),
);

/** Kosong boleh; jika diisi harus tepat `length` digit angka. */
export const exactDigits = (length: number) => (value: string) =>
   value === "" || new RegExp(`^\\d{${length}}$`).test(value) ? undefined : `Harus ${length} digit angka.`;

/** Kosong boleh; jika diisi harus `min`–`max` digit angka. */
export const rangeDigits = (min: number, max: number) => (value: string) =>
   value === "" || new RegExp(`^\\d{${min},${max}}$`).test(value) ? undefined : `Harus ${min}–${max} digit angka.`;

/** Kosong boleh; jika diisi harus angka 0–999,99 (berat/tinggi badan). */
export const ukuranBadan = (value: string) => {
   if (value === "") return undefined;
   const number = Number(value);
   return Number.isFinite(number) && number >= 0 && number <= 999.99 ? undefined : "Harus angka 0–999,99.";
};

/** Tanggal lahir tidak boleh setelah hari ini. */
export const notAfterToday = (value: string) => {
   if (!value) return undefined;
   const today = new Date();
   const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
   return value.slice(0, 10) > todayISO ? "Tanggal lahir tidak boleh setelah hari ini." : undefined;
};

export { defaultParams, type Params };

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}
