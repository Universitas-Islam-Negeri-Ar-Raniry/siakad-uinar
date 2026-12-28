import { useGetQuery } from "@/hooks/use-get-query";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useDeferredValue, useMemo, useState } from "react";
import { pendidikanEndpoint, type OptionItem, type WilayahItem } from "../../../utils";

type Referensi<TId> = { id: TId; nama: string };

export type JenisInstitusiItem = Referensi<string> & { id_jenjang_pend: number };

export type SekolahItem = { id: string; npsn: string; nama: string };
export type PerguruanTinggiItem = { id: string; kode: string | null; nama: string | null };
export type ProdiPerguruanTinggiItem = {
   id_prodi: string;
   kode_program_studi: string | null;
   nama_program_studi: string | null;
   nama_jenjang_pendidikan: string | null;
};

/**
 * Kode jenjang pendidikan tinggi PDDikti (D1 s.d. S3 Terapan). Jenjang ini mengisi asal perguruan tinggi;
 * jenjang lain mengisi asal sekolah. Sama dengan `isJenjangPerguruanTinggi` di backend.
 */
export const isJenjangPerguruanTinggi = (idJenjangPend: string | number) => {
   const id = Number(idJenjangPend);
   return id >= 20 && id < 90;
};

/** Pendidikan terakhir pendaftar, sesuai `selectPendidikan` di backend. */
export type PendidikanPendaftar = {
   id_pendaftar: string;
   id_jenjang_pend: number;
   id_wilayah: string;
   id_jenis_institusi: string;
   jenjang_pend: Referensi<number>;
   jenis_institusi: JenisInstitusiItem;
   wilayah: WilayahItem;
   nisn: string;
   tahun_lulus: number | string;
   id_sekolah: string | null;
   nama_jurusan: string | null;
   nilai_un: string | null;
   id_all_pt: string | null;
   id_all_prodi: string | null;
   nim: string | null;
   ipk: number | string | null;
   sks: number | string | null;
   sekolah: SekolahItem | null;
   all_pt: PerguruanTinggiItem | null;
   all_prodi: ProdiPerguruanTinggiItem | null;
};

/** `pendidikan` bernilai `null` bila belum diisi. */
export type PendidikanContent = { pendidikan: PendidikanPendaftar | null };

export type PendidikanFormOptions = {
   /** Tingkat studi periode pendaftaran pendaftar; menentukan jenjang asal yang diterima. */
   tingkat_pend: { id: string; jenjang: string; keterangan: string | null };
   jenjang_pend: Referensi<number>[];
   jenis_institusi: JenisInstitusiItem[];
};

export type PendidikanFormValues = {
   id_jenjang_pend: string;
   id_jenis_institusi: string;
   id_wilayah: string;
   nisn: string;
   tahun_lulus: string;
   id_sekolah: string;
   nama_jurusan: string;
   nilai_un: string;
   id_all_pt: string;
   id_all_prodi: string;
   nim: string;
   ipk: string;
   sks: string;
};

/** Id elemen `<form>` pendidikan; tombol Simpan di header kartu detail men-submit lewat atribut `form`. */
export const PENDIDIKAN_FORM_ID = "pendidikan-form";

/** Nilai `detailID` saat form pendidikan dibuka; pendidikan hanya satu per pendaftar. */
export const PENDIDIKAN_DETAIL_ID = "pendidikan";

/** Query key yang dimuat ulang setelah simpan; key detail diawali URL lengkap `/pendidikan/:id_pendaftar`. */
export const pendidikanRefetchQuery = (idPendaftar: string) => [[`${pendidikanEndpoint}/${idPendaftar}`]];

export function usePendidikan(idPendaftar?: string) {
   return useGetQueryDetail<PendidikanContent>({
      endpoint: pendidikanEndpoint,
      id: idPendaftar || undefined,
   });
}

/**
 * Jenjang pendidikan yang diterima tingkat studi periode pendaftar (tabel `tingkat_pend_jenjang_pend`) dan
 * jenis institusinya (beserta `id_jenjang_pend` untuk penyaringan per jenjang).
 */
export function usePendidikanFormOptions(idPendaftar?: string) {
   return useGetQueryDetail<PendidikanFormOptions>({
      endpoint: `${pendidikanEndpoint}/form-options`,
      id: idPendaftar || undefined,
   });
}

export const labelSekolah = (item: SekolahItem) => `${item.nama} (${item.npsn})`;
export const labelPerguruanTinggi = (item: PerguruanTinggiItem) => [item.nama, item.kode && `(${item.kode})`].filter(Boolean).join(" ");
export const labelProdiPerguruanTinggi = (item: ProdiPerguruanTinggiItem) =>
   [item.nama_jenjang_pendidikan, item.nama_program_studi].filter(Boolean).join(" ") || "-";

/**
 * Opsi combobox hasil pencarian server (minimal 3 huruf). Data tersimpan tetap disertakan agar label
 * pilihan saat ini tampil sebelum pengguna mencari.
 */
function useCariOptions<T>(path: string, selected: T | null | undefined, getId: (item: T) => string, getLabel: (item: T) => string) {
   const [cari, setCari] = useState("");
   const deferredCari = useDeferredValue(cari);

   const { results, isLoading } = useGetQuery<T>({
      endpoint: `${pendidikanEndpoint}/${path}`,
      params: { query: deferredCari },
      enabled: deferredCari.trim().length >= 3,
      usePagination: false,
   });

   const options = useMemo<OptionItem[]>(
      () =>
         [...(selected ? [selected] : []), ...results]
            .filter((item, index, list) => list.findIndex((other) => getId(other) === getId(item)) === index)
            .map((item) => ({ value: getId(item), label: getLabel(item) })),
      [selected, results, getId, getLabel],
   );

   return { options, isLoading, setCari };
}

const idSekolah = (item: SekolahItem) => item.id;
const idPerguruanTinggi = (item: PerguruanTinggiItem) => item.id;

export const useSekolahOptions = (selected?: SekolahItem | null) => useCariOptions("cari-sekolah", selected, idSekolah, labelSekolah);

export const usePerguruanTinggiOptions = (selected?: PerguruanTinggiItem | null) =>
   useCariOptions("cari-perguruan-tinggi", selected, idPerguruanTinggi, labelPerguruanTinggi);

/** Seluruh program studi milik perguruan tinggi terpilih. */
export function useProdiPerguruanTinggiOptions(idAllPt: string) {
   const { results, isLoading } = useGetQuery<ProdiPerguruanTinggiItem>({
      endpoint: `${pendidikanEndpoint}/prodi-perguruan-tinggi/${idAllPt}`,
      enabled: Boolean(idAllPt),
      usePagination: false,
   });

   const options = useMemo<OptionItem[]>(
      () => results.map((item) => ({ value: item.id_prodi, label: labelProdiPerguruanTinggi(item) })),
      [results],
   );

   return { options, isLoading };
}
