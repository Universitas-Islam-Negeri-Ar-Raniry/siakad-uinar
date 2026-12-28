import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { keluargaEndpoint } from "../../../utils";

export const JENIS_KELUARGA = [
   { value: "ayah", label: "Ayah" },
   { value: "ibu", label: "Ibu" },
   { value: "wali", label: "Wali" },
] as const;

export type JenisKeluarga = (typeof JENIS_KELUARGA)[number]["value"];

export const labelJenisKeluarga = (jenis: JenisKeluarga) => JENIS_KELUARGA.find((item) => item.value === jenis)?.label ?? jenis;

export const isJenisKeluarga = (value: string): value is JenisKeluarga => JENIS_KELUARGA.some((item) => item.value === value);

type Referensi = { id: number; nama: string | null } | null;

/** Data ayah/ibu/wali, sesuai `selectOrangTua` dan `selectWali` di backend. Wali tidak punya NIK dan kebutuhan khusus. */
export type AnggotaKeluarga = {
   id: string;
   id_pendaftar: string;
   nik?: string | null;
   nama: string;
   tanggal_lahir: string | null;
   id_pendidikan: number | null;
   id_pekerjaan: number | null;
   id_penghasilan: number | null;
   id_kebutuhan_khusus?: number | null;
   jenjang_pend: Referensi;
   pekerjaan: Referensi;
   penghasilan: Referensi;
   kebutuhan_khusus?: Referensi;
};

export type KeluargaContent = Record<JenisKeluarga, AnggotaKeluarga | null>;

export type KeluargaFormValues = {
   nik: string;
   nama: string;
   tanggal_lahir: string;
   id_pendidikan: string;
   id_pekerjaan: string;
   id_penghasilan: string;
   /** Jenis dasar terpilih (string id); disimpan sebagai satu bitmask gabungan, kosong = `0` (tidak ada). */
   id_kebutuhan_khusus: string[];
};

/** Kode "Lainnya"; bukan gabungan semua bit, jadi berdiri sendiri. */
const KEBUTUHAN_KHUSUS_LAINNYA = 65535;

/** Pasangan tingkat ringan/sedang yang tidak boleh dipilih bersamaan: C dengan C1, D dengan D1. */
const KEBUTUHAN_KHUSUS_EKSKLUSIF: readonly (readonly [number, number])[] = [
   [4, 8],
   [16, 32],
];

/** Bitmask `id_kebutuhan_khusus` diurai menjadi id jenis dasar; `0`/`null` berarti tidak ada. */
export const uraiKebutuhanKhusus = (id?: number | null): number[] => {
   if (!id) return [];
   if (id === KEBUTUHAN_KHUSUS_LAINNYA) return [KEBUTUHAN_KHUSUS_LAINNYA];

   return Array.from({ length: 16 }, (_, i) => 1 << i).filter((bit) => (id & bit) !== 0);
};

/** Jenis dasar terpilih digabung jadi satu bitmask; tanpa pilihan = `0` (tidak ada). */
export const gabungKebutuhanKhusus = (ids: string[]) => ids.reduce((total, id) => total | Number(id), 0);

/**
 * Centang/hapus satu jenis. Memilih "Lainnya" mengosongkan jenis lain (dan sebaliknya), memilih C/D melepas
 * C1/D1 (dan sebaliknya), sehingga hasilnya selalu gabungan yang ada di tabel `kebutuhan_khusus`.
 */
export const toggleKebutuhanKhusus = (selected: string[], value: string, checked: boolean): string[] => {
   if (!checked) return selected.filter((item) => item !== value);

   const id = Number(value);
   if (id === KEBUTUHAN_KHUSUS_LAINNYA) return [value];

   const lawan = KEBUTUHAN_KHUSUS_EKSKLUSIF.flatMap(([a, b]) => (id === a ? [b] : id === b ? [a] : []));

   return [...selected.filter((item) => Number(item) !== KEBUTUHAN_KHUSUS_LAINNYA && !lawan.includes(Number(item))), value];
};

/** Id elemen `<form>` keluarga; tombol Simpan di header kartu detail men-submit lewat atribut `form`. */
export const KELUARGA_FORM_ID = "keluarga-form";

/** Query key yang dimuat ulang setelah simpan; key detail diawali URL lengkap `/keluarga/:id_pendaftar`. */
export const keluargaRefetchQuery = (idPendaftar: string) => [[`${keluargaEndpoint}/${idPendaftar}`]];

/** Ayah, ibu, dan wali satu pendaftar dalam satu request. */
export function useKeluarga(idPendaftar?: string) {
   return useGetQueryDetail<KeluargaContent>({
      endpoint: keluargaEndpoint,
      id: idPendaftar || undefined,
   });
}
