type TransformConfig = {
   numeric?: readonly string[];
   date?: readonly string[];
   nullableEnum?: readonly string[];
};

type FormValue = string | string[] | boolean | Record<string, unknown> | unknown[];

export function createFormTransformer<T>(config: TransformConfig) {
   return (form: Record<string, FormValue>) => {
      const result: Record<string, unknown> = {};

      const numericSet = config.numeric ? new Set(config.numeric) : null;
      const dateSet = config.date ? new Set(config.date) : null;
      const nullableEnumSet = config.nullableEnum ? new Set(config.nullableEnum) : null;

      for (const key in form) {
         const fieldValue = form[key];
         let value: unknown = fieldValue;

         if (Array.isArray(fieldValue) && fieldValue.every((item) => typeof item === "string")) {
            value = fieldValue[0];
         }

         if (typeof value === "object" && value !== null && !Array.isArray(value) && "value" in value) {
            value = (value as Record<string, unknown>).value;
         }

         if (numericSet?.has(key) && typeof value === "string") {
            // Desimal format Indonesia ("3,25") diterima; tanpa ini Number() menghasilkan NaN → terkirim null.
            const trimmed = value.trim();
            value = trimmed === "" ? null : Number(trimmed.replace(",", "."));
         }

         if (dateSet?.has(key)) {
            if (value === "") {
               value = null;
            } else if (typeof value === "string") {
               const date = new Date(value);
               value = isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
            }
         }

         if (nullableEnumSet?.has(key) && typeof value === "string") {
            value = value === "" ? null : value;
         }

         result[key] = value;
      }

      return result as Partial<T>;
   };
}

export {};
