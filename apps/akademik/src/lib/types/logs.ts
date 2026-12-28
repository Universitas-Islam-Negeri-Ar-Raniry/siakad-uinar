import type { Pengguna } from "./pengguna";
import { createFormTransformer } from "../createFormTransformer";

export interface Logs {
   user_modified: string;
   modified?: Date;
   old_data?: unknown;
   new_data?: unknown;
   ip_address?: string;
   pengguna: Pengguna;
}

export type LogsPayload = Omit<
   Logs,
   "pengguna"
>;

const logsFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface LogsFormValues {
   user_modified: string;
   modified: string;
   old_data: unknown;
   new_data: unknown;
   ip_address: string;
}

export const logsFormDefaults: LogsFormValues = {
   user_modified: "",
   modified: "",
   old_data: null,
   new_data: null,
   ip_address: "",
};

export const mapLogsToFormValues = (value: Partial<LogsPayload> | null | undefined): LogsFormValues => ({
   user_modified: String(value?.user_modified ?? ""),
   modified: logsFormatDateValue(value?.modified),
   old_data: value?.old_data ?? null,
   new_data: value?.new_data ?? null,
   ip_address: String(value?.ip_address ?? ""),
});

export const transformLogs = createFormTransformer<LogsPayload>({date: [
      "modified"
   ]});
