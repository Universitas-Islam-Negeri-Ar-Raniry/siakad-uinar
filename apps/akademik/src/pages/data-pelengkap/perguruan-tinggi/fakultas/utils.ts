import { fakultasFormDefaults } from "@/lib/types/fakultas";

export const defaultValues = {
   ...fakultasFormDefaults,
   pejabat: {
      dekan: { value: "", label: "" },
      wakil_dekan_1: { value: "", label: "" },
      wakil_dekan_2: { value: "", label: "" },
      wakil_dekan_3: { value: "", label: "" },
      wakil_dekan_4: { value: "", label: "" },
   },
};
