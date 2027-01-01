import { penggunaFormDefaults, type PenggunaFormValues } from "@/lib/types/pengguna";
import type { PenggunaModuleAksesFormValues } from "@/lib/types/pengguna_module_akses";

export const endpoint = "/pengguna";

type AppDefaultValues = PenggunaFormValues & {
   pengguna_module_akses: Array<
      PenggunaModuleAksesFormValues & {
         id: string;
         title: string;
         description: string;
         checked: boolean;
      }
   >;
   pengguna_program_studi: string[];
};

export const defaultValues = {
   ...penggunaFormDefaults,
   pengguna_module_akses: [],
   pengguna_program_studi: [],
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return payload;
};
