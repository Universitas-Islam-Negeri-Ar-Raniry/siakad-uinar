import { PrismaClient } from "../../../generated/prisma/client";

const BASE_URL = "https://api.sevimaplatform.com/siakadcloud/v1";

export type SevimaListResponse<T> = {
   meta: { total: number; current_page: number; per_page: number; last_page: number };
   data: Array<{ type: string; id: string; attributes: T }>;
};

export type SevimaCredentials = {
   app_key: string;
   secret_key: string;
};

/**
 * Mengambil semua key API Sevima dari tabel api_sevima_key.
 * Raw SQL: model api_sevima_key di-@@ignore (tabel tanpa primary key), sehingga tidak ada di Prisma Client.
 * Memakai Prisma Query API butuh perubahan schema database. Query ini tidak menerima masukan apa pun.
 */
export const getAllSevimaCredentials = async (prisma: PrismaClient): Promise<SevimaCredentials[]> => {
   const rows = await prisma.$queryRaw<SevimaCredentials[]>`select app_key, secret_key from api_sevima_key order by app_key`;
   const credentials = rows.filter((row) => row.app_key && row.secret_key);

   if (credentials.length === 0) {
      throw new Error("Key API Sevima belum diatur di tabel api_sevima_key");
   }

   return credentials;
};

export const maskAppKey = (appKey: string) => `${appKey.slice(0, 6)}…`;

type PooledKey = {
   credentials: SevimaCredentials;
   coolUntil: number;
   disabled: boolean;
};

export type AcquireResult =
   | { type: "key"; index: number; credentials: SevimaCredentials }
   | { type: "wait"; ms: number }
   | { type: "exhausted" };

/**
 * Pool key Sevima. Satu key dipakai sampai kena 429, lalu pindah ke key berikutnya.
 * Key yang kena 429 diistirahatkan sementara; key yang ditolak (401/403) tidak dipakai lagi selama proses ini.
 */
export class SevimaKeyPool {
   private readonly keys: PooledKey[];
   private current = 0;

   constructor(credentials: SevimaCredentials[]) {
      this.keys = credentials.map((item) => ({ credentials: item, coolUntil: 0, disabled: false }));
   }

   get size() {
      return this.keys.length;
   }

   acquire(): AcquireResult {
      const now = Date.now();
      const active = this.keys.filter((key) => !key.disabled);

      if (active.length === 0) return { type: "exhausted" };

      for (let offset = 0; offset < this.keys.length; offset++) {
         const index = (this.current + offset) % this.keys.length;
         const key = this.keys[index];

         if (!key.disabled && key.coolUntil <= now) {
            this.current = index;
            return { type: "key", index, credentials: key.credentials };
         }
      }

      return { type: "wait", ms: Math.max(0, Math.min(...active.map((key) => key.coolUntil)) - now) };
   }

   markRateLimited(index: number, cooldownMs: number) {
      this.keys[index].coolUntil = Date.now() + cooldownMs;
      if (this.current === index) this.current = (index + 1) % this.keys.length;
   }

   markInvalid(index: number) {
      this.keys[index].disabled = true;
      if (this.current === index) this.current = (index + 1) % this.keys.length;
   }
}

/**
 * Request GET ke API Sevima. Mengembalikan status HTTP agar pemanggil bisa menangani 429 (rate limit).
 */
export const sevimaGet = async <T>(
   credentials: SevimaCredentials,
   endpoint: string,
   query: Record<string, string | number> = {},
   signal?: AbortSignal,
) => {
   const url = new URL(`${BASE_URL}/${endpoint}`);

   for (const [key, value] of Object.entries(query)) {
      url.searchParams.append(key, String(value));
   }

   const response = await fetch(url, {
      headers: {
         Accept: "application/json",
         "X-App-Key": credentials.app_key,
         "X-Secret-Key": credentials.secret_key,
      },
      signal,
   });

   if (!response.ok) {
      return { status: response.status, data: null, error: (await response.text()).slice(0, 300) };
   }

   return { status: response.status, data: (await response.json()) as T, error: null };
};
