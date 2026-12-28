const BASE_URL = "https://api.sevimaplatform.com/siakadcloud/v1";

const extractFirstJsonObject = (text: string): string | null => {
   let depth = 0;
   let inString = false;
   let escape = false;
   for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (escape) {
         escape = false;
         continue;
      }
      if (ch === "\\" && inString) {
         escape = true;
         continue;
      }
      if (ch === '"') {
         inString = !inString;
         continue;
      }
      if (inString) continue;
      if (ch === "{") depth++;
      if (ch === "}") {
         depth--;
         if (depth === 0) return text.slice(0, i + 1);
      }
   }
   return null;
};

interface SevimaRequestOptions {
   endpoint: string;
   query?: Record<string, string | number | boolean | undefined>;
   keyIndex?: number;
}

const getSevimaCredentials = (keyIndex = 1) => {
   const suffix = keyIndex === 1 ? "" : `_${keyIndex}`;
   const appKey = process.env[`SEVIMA_APP_KEY${suffix}` as keyof typeof process.env];
   const secretKey = process.env[`SEVIMA_SECRET_KEY${suffix}` as keyof typeof process.env];

   if (!appKey || !secretKey) {
      throw new Error(`Konfigurasi API Sevima keyIndex ${keyIndex} tidak ditemukan (SEVIMA_APP_KEY${suffix})`);
   }

   return { appKey, secretKey };
};

export const sevimaRequestWithStatus = async <T>({
   endpoint,
   query = {},
   keyIndex,
}: SevimaRequestOptions): Promise<{ status: number; data: T }> => {
   const { appKey, secretKey } = getSevimaCredentials(keyIndex);

   const url = new URL(`${BASE_URL}/${endpoint}`);

   Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined) {
         url.searchParams.append(key, String(value));
      }
   });

   const response = await fetch(url.toString(), {
      headers: {
         "Content-Type": "application/json",
         Accept: "application/json",
         "X-App-Key": appKey,
         "X-Secret-Key": secretKey,
      },
   });

   const contentType = response.headers.get("content-type") ?? "";
   if (!contentType.includes("application/json")) {
      const body = await response.text();
      throw new Error(`Sevima returned non-JSON response (${contentType}): ${body.slice(0, 200)}`);
   }

   const text = await response.text();
   if (!text || text.length < 10) {
      throw new Error(`Sevima returned empty or truncated response (${contentType}): ${text}`);
   }

   let data: T;
   try {
      data = JSON.parse(text) as T;
   } catch {
      const sanitized = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");
      try {
         data = JSON.parse(sanitized) as T;
      } catch {
         const firstObject = extractFirstJsonObject(sanitized);
         if (firstObject) {
            data = JSON.parse(firstObject) as T;
         } else {
            throw new Error(`Sevima returned invalid JSON (${contentType}, length=${text.length}): ${text.slice(0, 200)}`);
         }
      }
   }

   return { status: response.status, data };
};

export const sevimaRequest = async <T>({ endpoint, query = {}, keyIndex }: SevimaRequestOptions): Promise<T> => {
   const { appKey, secretKey } = getSevimaCredentials(keyIndex);

   const url = new URL(`${BASE_URL}/${endpoint}`);

   Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined) {
         url.searchParams.append(key, String(value));
      }
   });

   const response = await fetch(url.toString(), {
      headers: {
         "Content-Type": "application/json",
         Accept: "application/json",
         "X-App-Key": appKey,
         "X-Secret-Key": secretKey,
      },
   });

   if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`HTTP ${response.status}: ${response.statusText} | body: ${errorBody.slice(0, 500)}`);
   }

   const contentType = response.headers.get("content-type") ?? "";
   if (!contentType.includes("application/json")) {
      const body = await response.text();
      throw new Error(`Sevima returned non-JSON response (${contentType}): ${body.slice(0, 200)}`);
   }

   const text = await response.text();
   if (!text || text.length < 10) {
      throw new Error(`Sevima returned empty or truncated response (${contentType}): ${text}`);
   }
   try {
      return JSON.parse(text) as T;
   } catch {
      const sanitized = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");
      try {
         return JSON.parse(sanitized) as T;
      } catch {
         const firstObject = extractFirstJsonObject(sanitized);
         if (firstObject) {
            return JSON.parse(firstObject) as T;
         }
         throw new Error(`Sevima returned invalid JSON (${contentType}, length=${text.length}): ${text.slice(0, 200)}`);
      }
   }
};
