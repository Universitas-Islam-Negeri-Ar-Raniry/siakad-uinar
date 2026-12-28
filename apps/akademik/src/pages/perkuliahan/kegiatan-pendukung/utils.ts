import type { JenisKegiatanPendukung } from "@/lib/types/jenis_kegiatan_pendukung";
import type { JenisPembimbing } from "@/lib/types/jenis_pembimbing";
import { kegiatanPendukungFormDefaults, type KegiatanPendukungFormValues } from "@/lib/types/kegiatan_pendukung";
import {
   pembimbingKegiatanPendukungFormDefaults,
   transformPembimbingKegiatanPendukung,
   type PembimbingKegiatanPendukung,
   type PembimbingKegiatanPendukungFormValues,
} from "@/lib/types/pembimbing_kegiatan_pendukung";
import type { Periode } from "@/lib/types/periode";
import {
   pesertaKegiatanPendukungFormDefaults,
   transformPesertaKegiatanPendukung,
   type PesertaKegiatanPendukungFormValues,
} from "@/lib/types/peserta_kegiatan_pendukung";
import type { ProgramStudi } from "@/lib/types/program_studi";
import {
   rincianKegiatanPendukungFormDefaults,
   transformRincianKegiatanPendukung,
   type RincianKegiatanPendukungFormValues,
} from "@/lib/types/rincian_kegiatan_pendukung";
import { ClipboardList, ListChecks, UserRoundCheck, Users } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/kegiatan-pendukung";

export const defaultParams = {
   search: "",
   id_program_studi: "",
   id_periode: "",
   id_jenis_kegiatan_pendukung: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

export interface ContentOptions {
   periode?: Periode[];
   program_studi?: ProgramStudi[];
   jenis_kegiatan_pendukung?: JenisKegiatanPendukung[];
}

export type ContentOptionsForms = ContentOptions;

type AppFormValues = KegiatanPendukungFormValues;

export const appFormValues = {
   ...kegiatanPendukungFormDefaults,
} as AppFormValues;

export const DETAIL_TABS_MENUS = [
   {
      label: "Data Kegiatan",
      value: "data-kegiatan",
      icon: ClipboardList,
   },
   {
      label: "Peserta",
      value: "peserta",
      icon: Users,
   },
   {
      label: "Pembimbing",
      value: "pembimbing",
      icon: UserRoundCheck,
   },
   {
      label: "Rincian Kegiatan",
      value: "rincian-kegiatan",
      icon: ListChecks,
   },
];

export type DetailTabsValueItems = "data-kegiatan" | "peserta" | "pembimbing" | "rincian-kegiatan";

export interface CardActionsProps {
   tabActive: DetailTabsValueItems;
   openForms: boolean;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
   setDetailID: Dispatch<SetStateAction<string>>;
   setOpenDetail: Dispatch<SetStateAction<boolean>>;
   isPending: boolean;
   handleSubmit: () => void;
   openDetail: boolean;
}

export type SebaranProdiOption = Pick<ProgramStudi, "id" | "nama" | "id_fakultas"> & {
   tingkat_pend: Pick<ProgramStudi["tingkat_pend"], "jenjang">;
   fakultas: {
      nama: string;
   };
};

export type SebaranProdiFormValue = SebaranProdiOption & {
   id_program_studi: string;
   checked: boolean;
};

type AppFormValuesDetail = {
   sebaran_kegiatan_pendukung: SebaranProdiFormValue[];
   id_kegiatan_pendukung: string;
} & PesertaKegiatanPendukungFormValues &
   PembimbingKegiatanPendukungFormValues &
   RincianKegiatanPendukungFormValues;

export const appFormValuesDetail = {
   ...pesertaKegiatanPendukungFormDefaults,
   ...pembimbingKegiatanPendukungFormDefaults,
   ...rincianKegiatanPendukungFormDefaults,
   sebaran_kegiatan_pendukung: [],
   id_kegiatan_pendukung: "",
} as AppFormValuesDetail;

export const transformValuePayload = (tabActive: DetailTabsValueItems, payload: AppFormValuesDetail) => {
   switch (tabActive) {
      case "data-kegiatan":
         return {
            id_kegiatan_pendukung: payload.id_kegiatan_pendukung,
            sebaran_kegiatan_pendukung:
               payload.sebaran_kegiatan_pendukung.map((item) => ({
                  id_program_studi: item.id_program_studi,
                  checked: item.checked,
               })) ?? [],
         };
      case "peserta":
         return transformPesertaKegiatanPendukung({ ...payload });
      case "pembimbing":
         return transformPembimbingKegiatanPendukung({ ...payload });
      case "rincian-kegiatan":
         return transformRincianKegiatanPendukung({ ...payload });
      default:
         return { ...appFormValuesDetail };
   }
};

export interface ContentOptionsPembimbing {
   jenis_pembimbing?: JenisPembimbing[];
}

export interface ContentOptionsRincianKegiatan {
   pembimbing_kegiatan_pendukung?: PembimbingKegiatanPendukung[];
}
