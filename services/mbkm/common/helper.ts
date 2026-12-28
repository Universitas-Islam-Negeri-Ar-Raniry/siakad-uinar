import type { MultipartFields } from "@fastify/multipart";

export function sanitizeString(value: unknown): string | null {
   if (typeof value !== "string") return null;

   const cleaned = value.trim().replaceAll(/\s+/g, " ");

   return cleaned.length ? cleaned : null;
}

export const readMultipartField = (fields: MultipartFields, fieldname: string): string | undefined => {
   const field = fields[fieldname];
   const part = Array.isArray(field) ? field[0] : field;

   return part?.type === "field" ? String(part.value) : undefined;
};
