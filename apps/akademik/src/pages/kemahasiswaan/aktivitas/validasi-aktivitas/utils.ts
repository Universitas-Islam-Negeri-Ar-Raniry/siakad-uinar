import { transformAktivitasPrestasi, type AktivitasPrestasi, type AktivitasPrestasiFormValues } from "@/lib/types/aktivitas_prestasi";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";

export const endpoint = "/kemahasiswaan/aktivitas/validasi-aktivitas";

export interface ContentDetail {
   riwayat_pendidikan?: RiwayatPendidikan;
   aktivitas_prestasi?: AktivitasPrestasi[];
   total_poin?: number;
   total_poin_valid?: number;
}

type AppDefaultValues = {
   aktivitas_prestasi: AktivitasPrestasiFormValues[];
};

export const defaultValues = {
   aktivitas_prestasi: [],
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      aktivitas_prestasi: payload?.aktivitas_prestasi?.map((item) => transformAktivitasPrestasi({ ...item })) ?? [],
   };
};
