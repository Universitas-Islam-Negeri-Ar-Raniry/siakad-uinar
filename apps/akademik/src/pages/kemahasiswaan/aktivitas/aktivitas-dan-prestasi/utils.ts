import {
   aktivitasPrestasiFormDefaults,
   transformAktivitasPrestasi,
   type AktivitasPrestasiFormValues,
} from "@/lib/types/aktivitas_prestasi";
import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import type { JenisDokumenPendukung } from "@/lib/types/jenis_dokumen_pendukung";
import type { KelompokAktivitasMahasiswa } from "@/lib/types/kelompok_aktivitas_mahasiswa";
import { transformPenanggungJawabAktivitas, type PenanggungJawabAktivitasFormValues } from "@/lib/types/penanggung_jawab_aktivitas";
import type { PeringkatAktivitas } from "@/lib/types/peringkat_aktivitas";
import type { Periode } from "@/lib/types/periode";
import type { TingkatPrestasi } from "@/lib/types/tingkat_prestasi";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/kemahasiswaan/aktivitas/aktivitas-dan-prestasi";

type AppDefaultValues = AktivitasPrestasiFormValues & {
   penanggung_jawab_aktivitas: PenanggungJawabAktivitasFormValues[];
};

export const defaultValues = {
   ...aktivitasPrestasiFormDefaults,
   penanggung_jawab_aktivitas: [],
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformAktivitasPrestasi({ ...payload }),
      penanggung_jawab_aktivitas: payload.penanggung_jawab_aktivitas.map((item) => ({ ...transformPenanggungJawabAktivitas({ ...item }) })),
   };
};

export interface ContentOptions {
   kelompok_aktivitas_mahasiswa?: KelompokAktivitasMahasiswa[];
   jenis_dokumen_pendukung?: JenisDokumenPendukung[];
   peringkat_aktivitas?: PeringkatAktivitas[];
   tingkat_prestasi?: TingkatPrestasi[];
   periode?: Periode[];
   jenis_aktivitas_mahasiswa?: JenisAktivitasMahasiswa[];
}

export const defaultParams = {
   search: "",
   id_periode: "",
   id_jenis_aktivitas_mahasiswa: "",
   id_kelompok_aktivitas_mahasiswa: "",
   valid: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}
