export function normalizeEmptyString<T>(obj: T): T {
   if (obj === null || typeof obj !== "object") {
      return obj;
   }

   if (Array.isArray(obj)) {
      obj.forEach((item, index) => {
         obj[index] = normalizeEmptyString(item);
      });

      return obj;
   }

   const record = obj as Record<string, unknown>;

   Object.keys(record).forEach((key) => {
      const value = record[key];

      if (value === "") {
         record[key] = null;
      } else if (value !== null && typeof value === "object") {
         record[key] = normalizeEmptyString(value);
      }
   });

   return obj;
}
