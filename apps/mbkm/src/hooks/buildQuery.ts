export function buildQuery(params?: Record<string, unknown>) {
   if (!params) return "";

   const query = new URLSearchParams();

   for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
         query.append(key, String(value));
      }
   }

   return query.toString() ? `?${query.toString()}` : "";
}
