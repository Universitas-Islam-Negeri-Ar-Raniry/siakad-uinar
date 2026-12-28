import { infoSkpiFormDefaults, transformInfoSkpi, type InfoSkpiFormValues } from "@/lib/types/info_skpi";
import {
   skpiKemampuanKerjaFormDefaults,
   transformSkpiKemampuanKerja,
   type SkpiKemampuanKerjaFormValues,
} from "@/lib/types/skpi_kemampuan_kerja";
import { skpiKkniFormDefaults, transformSkpiKkni, type SkpiKkniFormValues } from "@/lib/types/skpi_kkni";
import { skpiPenguasaanFormDefaults, transformSkpiPenguasaan, type SkpiPenguasaanFormValues } from "@/lib/types/skpi_penguasaan";
import { skpiSikapFormDefaults, transformSkpiSikap, type SkpiSikapFormValues } from "@/lib/types/skpi_sikap";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/kemahasiswaan/skpi/settings-informasi";

export const defaultParams = {
   search: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
}

export const tabsMenus = [
   {
      value: "settings-kkni",
      label: "Settings KKNI",
   },
   {
      value: "kemampuan-kerja",
      label: "Kemampuan Kerja",
   },
   {
      value: "penguasaan-pengetahuan",
      label: "Penguasaan Pengetahuan",
   },
   {
      value: "sikap-khusus",
      label: "Sikap Khusus",
   },
] as const;

export type TabsMenuValue = (typeof tabsMenus)[number]["value"];

type AppDefaultValues = {
   info_skpi: InfoSkpiFormValues;
   skpi_kemampuan_kerja: SkpiKemampuanKerjaFormValues;
   skpi_kkni: SkpiKkniFormValues;
   skpi_penguasaan: SkpiPenguasaanFormValues;
   skpi_sikap: SkpiSikapFormValues;
};

export const defaultValues = {
   info_skpi: infoSkpiFormDefaults,
   skpi_kemampuan_kerja: skpiKemampuanKerjaFormDefaults,
   skpi_kkni: skpiKkniFormDefaults,
   skpi_penguasaan: skpiPenguasaanFormDefaults,
   skpi_sikap: skpiSikapFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      info_skpi: transformInfoSkpi({ ...payload.info_skpi }),
      skpi_kemampuan_kerja: transformSkpiKemampuanKerja({ ...payload.skpi_kemampuan_kerja }),
      skpi_kkni: transformSkpiKkni({ ...payload.skpi_kkni }),
      skpi_penguasaan: transformSkpiPenguasaan({ ...payload.skpi_penguasaan }),
      skpi_sikap: transformSkpiSikap({ ...payload.skpi_sikap }),
   };
};

export type ContentOptions = {
   tingkat_pend?: TingkatPend[];
};
