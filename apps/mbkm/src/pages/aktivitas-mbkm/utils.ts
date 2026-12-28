import { Award, BookOpenCheck, ClipboardList, History, UserCheck } from "lucide-react";
import { createFormData } from "@/hooks/create-formdata";
import { useGetQuery } from "@/hooks/use-get-query";
import { aktivitasMbkmFormDefaults, transformAktivitasMbkm, type AktivitasMbkmFormValues } from "@/lib/types/aktivitas_mbkm";
import type { Instansi } from "@/lib/types/instansi";
import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import type { Mahasiswa } from "@/lib/types/mahasiswa";
import type { Periode } from "@/lib/types/periode";
import type { PosisiPekerjaan } from "@/lib/types/posisi_pekerjaan";
import type { PosisiPekerjaanMitra } from "@/lib/types/posisi_pekerjaan_mitra";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import type { StatusAktivitasMbkm } from "@/lib/types/status_aktivitas_mbkm";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { MatakuliahKurikulum } from "@/lib/types/matakuliah_kurikulum";
import type { JenisPembimbing } from "@/lib/types/jenis_pembimbing";
import {
   pembimbingAktivitasMbkmFormDefaults,
   transformPembimbingAktivitasMbkm,
   type PembimbingAktivitasMbkmFormValues,
} from "@/lib/types/pembimbing_aktivitas_mbkm";
import { joinNullable, omitKeys } from "@/lib/utils";
import { useDeferredValue, useMemo, useState } from "react";

export const endpoint = "/aktivitas-mbkm";

type AppDefaultValues = Omit<AktivitasMbkmFormValues, "file_pendukung"> & {
   file_pendukung: File | null;
};

export const defaultValues = {
   ...aktivitasMbkmFormDefaults,
   file_pendukung: null,
} as AppDefaultValues;

// File pendukung tidak ikut payload JSON; diunggah terpisah ke Google Drive lewat `uploadFilePendukung`.
export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformAktivitasMbkm({
         ...omitKeys(payload, ["file_pendukung", "link_file_pendukung", "create_at", "update_at", "user_modified"]),
      }),
   };
};

export const uploadFilePendukung = (
   getIdAktivitasMbkm: (response: { data?: Record<string, string> }) => string | undefined,
   getFile: () => File | null,
) => ({
   endpoint: `${endpoint}/upload-file-pendukung`,
   files: (response: { data?: Record<string, string> }) =>
      createFormData({
         id_aktivitas_mbkm: getIdAktivitasMbkm(response),
         file_pendukung: getFile(),
      }),
});

export type InstansiOption = Pick<Instansi, "id" | "nama"> & {
   posisi_pekerjaan_mitra: (Pick<PosisiPekerjaanMitra, "id"> & { posisi_pekerjaan: Pick<PosisiPekerjaan, "nama"> })[];
};

export interface ContentOptions {
   periode?: Pick<Periode, "id_periode" | "nama">[];
   jenis_aktivitas_mahasiswa?: Pick<JenisAktivitasMahasiswa, "id" | "nama">[];
   status_aktivitas_mbkm?: Pick<StatusAktivitasMbkm, "id" | "nama">[];
   instansi?: InstansiOption[];
}

export type MahasiswaOption = Pick<RiwayatPendidikan, "id" | "nim"> & { mahasiswa?: Pick<Mahasiswa, "nama_mahasiswa"> };

const toMahasiswaOption = (item: MahasiswaOption) => ({
   value: String(item.id),
   label: joinNullable(item.nim, item.mahasiswa?.nama_mahasiswa) || String(item.id),
});

/**
 * Opsi mahasiswa diambil lewat pencarian karena data riwayat pendidikan berjumlah besar.
 * `selected` dipakai agar label mahasiswa yang sudah tersimpan tetap tampil di form edit.
 */
export const useMahasiswaOptions = (selected?: MahasiswaOption | null) => {
   const [search, setSearch] = useState<string>("");

   const deferredSearch = useDeferredValue(search);

   const { results, isLoading } = useGetQuery<MahasiswaOption>({
      endpoint: `${endpoint}/cari-mahasiswa`,
      params: deferredSearch ? { search: deferredSearch } : {},
      usePagination: false,
      enabled: Boolean(deferredSearch),
   });

   const options = useMemo(() => {
      const items = (results ?? []).map(toMahasiswaOption);

      if (selected?.id && !items.some((item) => item.value === String(selected.id))) {
         items.push(toMahasiswaOption(selected));
      }

      return items;
   }, [results, selected]);

   return { options, setSearch, isLoading };
};

export const DETAIL_TABS_MENU = [
   { value: "detail-aktivitas", label: "Detail Aktivitas", icon: ClipboardList },
   { value: "matakuliah-konversi", label: "Mata Kuliah Konversi", icon: BookOpenCheck },
   { value: "pembimbing", label: "Pembimbing", icon: UserCheck },
   { value: "log-aktivitas", label: "Log Aktivitas", icon: History },
   { value: "penilaian", label: "Penilaian", icon: Award },
] as const;

export type DetailTabsMenu = (typeof DETAIL_TABS_MENU)[number]["value"];

// mata kuliah konversi mbkm
export const endpointMatakuliahKonversi = "/aktivitas-mbkm/matakuliah-konversi";

type MatakuliahKonversiDefaultValues = {
   id_matakuliah_kurikulum: string[];
};

export const defaultValuesMatakuliahKonversi: MatakuliahKonversiDefaultValues = {
   id_matakuliah_kurikulum: [],
};

export const transformPayloadMatakuliahKonversi = (payload: MatakuliahKonversiDefaultValues, id_aktivitas_mbkm: string) => {
   return {
      id_aktivitas_mbkm,
      id_matakuliah_kurikulum: payload.id_matakuliah_kurikulum,
   };
};

export interface MatakuliahKonversiFormOptions {
   matakuliah_kurikulum?: (Pick<MatakuliahKurikulum, "id" | "semester"> & {
      matakuliah: Pick<Matakuliah, "kode" | "nama" | "sks">;
   })[];
}

export type MatakuliahKurikulumOption = NonNullable<MatakuliahKonversiFormOptions["matakuliah_kurikulum"]>[number];

// pembimbing aktivitas mbkm
export const endpointPembimbing = "/aktivitas-mbkm/pembimbing";

export const defaultValuesPembimbing = {
   ...pembimbingAktivitasMbkmFormDefaults,
} as PembimbingAktivitasMbkmFormValues;

// `id_aktivitas_mbkm` diambil dari URL halaman detail; telepon dan email kosong dikirim null karena API menolak string kosong untuk email.
export const transformPayloadPembimbing = (payload: PembimbingAktivitasMbkmFormValues, id_aktivitas_mbkm: string) => {
   return {
      ...transformPembimbingAktivitasMbkm({
         ...omitKeys(payload, ["create_at", "update_at", "user_modified"]),
         id_aktivitas_mbkm,
      }),
      telepon: payload.telepon.trim() || null,
      email: payload.email.trim() || null,
   };
};

export interface ContentOptionsPembimbing {
   jenis_pembimbing?: Pick<JenisPembimbing, "id" | "nama">[];
}
