/**
 * Header Content-Type untuk body request. Hanya body string (JSON) yang diberi `application/json`:
 * Fastify menolak request ber-Content-Type JSON tanpa body (FST_ERR_CTP_EMPTY_JSON_BODY), dan FormData
 * harus dibiarkan agar browser mengisi boundary-nya sendiri.
 */
export const headerKonten = (body: BodyInit | null | undefined): Record<string, string> =>
   typeof body === "string" ? { "Content-Type": "application/json" } : {};
