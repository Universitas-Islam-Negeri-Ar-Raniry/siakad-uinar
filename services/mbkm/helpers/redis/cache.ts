import { FastifyRequest } from "fastify";
import { buildCachePattern } from "./cache-key";
import { redis } from "./redis";

interface CacheOptions<T> {
   key: string;
   ttl?: number;
   callback: () => Promise<T>;
}

const MASTER_DATA_DEPENDENT_CACHE_PATTERNS = [
   "GET:/data-pelengkap*",
   "GET:/aktivitas-mbkm*",
   "GET:/penawaran-mbkm*",
   "GET:/kampus-merdeka*",
   "GET:/portal/mahasiswa*",
] as const;

export const remember = async <T>({ key, ttl = 600, callback }: CacheOptions<T>): Promise<T> => {
   try {
      const cached = await redis.get(key);

      if (cached) {
         return JSON.parse(cached) as T;
      }

      const data = await callback();

      await redis.set(key, JSON.stringify(data), "EX", ttl);

      return data;
   } catch (error) {
      console.error(`[Redis Cache] Error pada key "${key}":`, error);

      return await callback();
   }
};

const forget = async (key: string) => {
   await redis.del(key);
};

const flush = async () => {
   await redis.flushdb();
};

const deleteByPattern = async (pattern: string): Promise<number> => {
   const stream = redis.scanStream({
      match: pattern,
      count: 100,
   });

   let deleted = 0;

   for await (const keys of stream) {
      if (keys.length > 0) {
         deleted += await redis.del(...keys);
      }
   }

   return deleted;
};

export const forgetByPattern = async (pattern: string): Promise<number> => {
   const deleted = await deleteByPattern(pattern);

   if (!pattern.startsWith("GET:/data-pelengkap/")) {
      return deleted;
   }

   const dependentDeleted = await Promise.all(MASTER_DATA_DEPENDENT_CACHE_PATTERNS.map(deleteByPattern));

   return deleted + dependentDeleted.reduce((total, count) => total + count, 0);
};

export const forgetByRequest = async (request: FastifyRequest, removeLastSegment = false): Promise<number> => {
   let pattern = buildCachePattern(request);

   if (removeLastSegment) {
      pattern = pattern.replace(/\/[^/]+$/, "");
   }

   return forgetByPattern(`${pattern}*`);
};
