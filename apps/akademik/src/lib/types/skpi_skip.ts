import type { ProgramStudi } from "./program_studi";
import { createFormTransformer } from "../createFormTransformer";

export interface SkpiSkip {
   id_program_studi: number;
   sikap: string;
   sikap_en?: string;
   create_at?: Date;
   update_at?: Date;
   user_modified?: string;
   program_studi: ProgramStudi;
}

export type SkpiSkipPayload = Omit<
   SkpiSkip,
   "program_studi"
>;

const skpiSkipFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface SkpiSkipFormValues {
   id_program_studi: string;
   sikap: string;
   sikap_en: string;
   create_at: string;
   update_at: string;
   user_modified: string;
}

export const skpiSkipFormDefaults: SkpiSkipFormValues = {
   id_program_studi: "",
   sikap: "",
   sikap_en: "",
   create_at: "",
   update_at: "",
   user_modified: "",
};

export const mapSkpiSkipToFormValues = (value: Partial<SkpiSkipPayload> | null | undefined): SkpiSkipFormValues => ({
   id_program_studi: String(value?.id_program_studi ?? ""),
   sikap: String(value?.sikap ?? ""),
   sikap_en: String(value?.sikap_en ?? ""),
   create_at: skpiSkipFormatDateValue(value?.create_at),
   update_at: skpiSkipFormatDateValue(value?.update_at),
   user_modified: String(value?.user_modified ?? ""),
});

export const transformSkpiSkip = createFormTransformer<SkpiSkipPayload>({numeric: [
      "id_program_studi"
   ],

   date: [
      "create_at",
      "update_at"
   ]});
