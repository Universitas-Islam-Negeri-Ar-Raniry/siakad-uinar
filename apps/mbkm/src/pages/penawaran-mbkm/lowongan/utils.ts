import { BookOpenCheck, ClipboardList, UserCheck, Users } from "lucide-react";
import type { Instansi } from "@/lib/types/instansi";
import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import { lowonganMbkmFormDefaults, transformLowonganMbkm, type LowonganMbkmFormValues } from "@/lib/types/lowongan_mbkm";
import { pembimbingMbkmFormDefaults, transformPembimbingMbkm, type PembimbingMbkmFormValues } from "@/lib/types/pembimbing_mbkm";
import { omitKeys } from "@/lib/utils";
import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/penawaran-mbkm/lowongan";

export const defaultParams = {
   search: "",
   id_unit_pengampu: "",
   id_periode: "",
   program_mbkm: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

type AppDefaultValues = LowonganMbkmFormValues;

export const defaultValues = {
   ...lowonganMbkmFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformLowonganMbkm({ ...payload }),
   };
};

export interface ContentOptions {
   periode?: Pick<Periode, "id_periode" | "nama">[];
   program_studi?: (Pick<ProgramStudi, "id" | "nama"> & { tingkat_pend: Pick<TingkatPend, "jenjang"> })[];
   jenis_aktivitas_mahasiswa?: Pick<JenisAktivitasMahasiswa, "id" | "nama">[];
   instansi?: Pick<Instansi, "id" | "nama">[];
}

export const detailTabsMenus = [
   { value: "detail-aktivitas", label: "Detail Aktivitas", icon: ClipboardList },
   { value: "mata-kuliah-konversi", label: "Mata Kuliah Konversi", icon: BookOpenCheck },
   { value: "pembimbing", label: "Pembimbing", icon: UserCheck },
   { value: "pendaftar", label: "Pendaftar", icon: Users },
] as const;

export type DetailTabsMenu = (typeof detailTabsMenus)[number]["value"];

// pembimbing mbkm
export const endpointPembimbing = "/penawaran-mbkm/lowongan/pembimbing";

export const defaultValuesPembimbing = {
   ...pembimbingMbkmFormDefaults,
} as PembimbingMbkmFormValues;

export const transformPayloadPembimbing = (payload: PembimbingMbkmFormValues, id_lowongan_mbkm: string) => {
   return {
      ...transformPembimbingMbkm({
         ...omitKeys(payload, ["create_at", "update_at", "user_modified"]),
         id_lowongan_mbkm,
      }),
   };
};
