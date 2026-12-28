import type { MultipartFields } from "@fastify/multipart";

export const readMultipartField = (fields: MultipartFields, fieldname: string): string | undefined => {
   const field = fields[fieldname];
   const part = Array.isArray(field) ? field[0] : field;

   return part?.type === "field" ? String(part.value) : undefined;
};
