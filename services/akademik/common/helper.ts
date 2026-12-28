import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { MultipartFields } from "@fastify/multipart";

dayjs.extend(utc);
dayjs.extend(customParseFormat);

export function sanitizeString(value: unknown): string | null {
   if (typeof value !== "string") return null;

   const cleaned = value.trim().replaceAll(/\s+/g, " ");

   return cleaned.length ? cleaned : null;
}

export function sanitizeNumericString(value: unknown): string | null {
   if (typeof value !== "string" && typeof value !== "number") {
      return null;
   }

   const cleaned = String(value).trim().replaceAll(/[^\d]/g, "");

   return cleaned.length ? cleaned : null;
}

export function normalizeMultilineText(value: unknown) {
   return value ? String(value).replace(/\n/g, "<br/>") : "";
}

export function getGenapGanjil(idPeriode: string | number): "genap" | "ganjil" | "" {
   const lastDigit = String(idPeriode).at(-1);

   switch (lastDigit) {
      case "1":
         return "ganjil";
      case "2":
         return "genap";
      default:
         return "";
   }
}

export const readMultipartField = (fields: MultipartFields, fieldname: string): string | undefined => {
   const field = fields[fieldname];
   const part = Array.isArray(field) ? field[0] : field;

   return part?.type === "field" ? String(part.value) : undefined;
};

/**
 * Memastikan kolom unik yang dipakai sebagai `where` pada upsert terisi. Kolomnya nullable di schema,
 * sehingga tanpa pemeriksaan ini Prisma tetap gagal saat runtime, hanya dengan pesan yang kurang jelas.
 */
export function requireUniqueKey<T>(value: T | null | undefined, field: string): T {
   if (value === null || value === undefined || value === "") {
      throw new Error(`Kolom unik "${field}" wajib diisi untuk upsert.`);
   }

   return value;
}
