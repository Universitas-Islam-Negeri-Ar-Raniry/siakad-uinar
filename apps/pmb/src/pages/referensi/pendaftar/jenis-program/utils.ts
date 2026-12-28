import { iya_tidak } from "@/lib/types/iya_tidak";
import { jenisProgramFormDefaults, transformJenisProgram, type JenisProgramFormValues } from "@/lib/types/jenis_program";
import { enumToLabel } from "@/lib/utils";

export const endpoint = "/referensi/pendaftar/jenis-program";

type AppDefaultValues = JenisProgramFormValues;

export const defaultValues = {
   ...jenisProgramFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformJenisProgram({ ...payload }),
   };
};

export const optionsIpc = Object.values(iya_tidak).map((value) => ({
   value,
   label: enumToLabel(value),
}));
