import { FastifyRequest } from "fastify";
import { buildCachePattern } from "./cache-key";
import { redis } from "./redis";

interface CacheOptions<T> {
   key: string;
   /** Detik. */
   ttl?: number;
   callback: () => Promise<T>;
}

/**
 * Request yang sedang berjalan per key, agar request bersamaan untuk key yang sama
 * (mis. saat cache baru kedaluwarsa di masa pengisian KRS) hanya menjalankan satu query.
 * Berlaku per proses.
 */
const inflight = new Map<string, Promise<unknown>>();

const loadAndStore = async <T>({ key, ttl = 600, callback }: CacheOptions<T>): Promise<T> => {
   let cached: string | null = null;

   try {
      cached = await redis.get(key);
   } catch (error) {
      // Redis bermasalah: layani langsung dari database tanpa cache.
      console.error(`[Redis Cache] Gagal membaca key "${key}":`, error);
      return await callback();
   }

   if (cached) {
      return JSON.parse(cached) as T;
   }

   // Error dari callback (mis. database) sengaja tidak ditangkap di sini, supaya query yang gagal
   // tidak diulang dan menggandakan beban database yang sedang tinggi.
   const data = await callback();

   try {
      await redis.set(key, JSON.stringify(data), "EX", ttl);
   } catch (error) {
      console.error(`[Redis Cache] Gagal menyimpan key "${key}":`, error);
   }

   return data;
};

export const remember = async <T>(options: CacheOptions<T>): Promise<T> => {
   const pending = inflight.get(options.key);

   if (pending) {
      return (await pending) as T;
   }

   const promise = loadAndStore(options).finally(() => inflight.delete(options.key));
   inflight.set(options.key, promise);

   return await promise;
};

export const forgetByPattern = async (pattern: string): Promise<number> => {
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

/**
 * Versi SCAN yang dibatasi: paling sering sekali per `delayMs` untuk tiap pola (di semua instance),
 * dijalankan di akhir jendela waktu sehingga semua perubahan di dalam jendela ikut terhapus.
 * Tidak menunggu SCAN selesai, jadi tidak memperlambat response.
 * Cocok untuk cache bersama yang sering diinvalidasi saat beban tinggi.
 */
export const forgetByPatternDebounced = (pattern: string, delayMs = 5000): void => {
   void (async () => {
      try {
         const acquired = await redis.set(`cache-forget-lock:${pattern}`, "1", "PX", delayMs, "NX");

         if (acquired !== "OK") {
            return;
         }

         setTimeout(() => {
            forgetByPattern(pattern).catch((error: unknown) => console.error(`[Redis Cache] Gagal menghapus pola "${pattern}":`, error));
         }, delayMs);
      } catch (error) {
         console.error(`[Redis Cache] Gagal menjadwalkan penghapusan pola "${pattern}":`, error);
      }
   })();
};

/** TTL nomor versi; jauh lebih lama dari TTL cache agar versi lama tidak "hidup kembali". */
const VERSION_TTL_SECONDS = 60 * 60 * 24;

/**
 * Nomor versi cache untuk satu cakupan (mis. `krs:<nim>`). Dipakai sebagai bagian dari cache key,
 * sehingga invalidasi cukup dengan menaikkan versi (O(1)) tanpa SCAN.
 */
export const getCacheVersion = async (scope: string): Promise<string> => {
   try {
      return (await redis.get(`cache-version:${scope}`)) ?? "0";
   } catch (error) {
      console.error(`[Redis Cache] Gagal membaca versi "${scope}":`, error);
      return "0";
   }
};

/** Membuat semua cache dengan versi lama untuk cakupan ini tidak terpakai lagi; cache lama kedaluwarsa sendiri. */
export const bumpCacheVersion = async (scope: string): Promise<void> => {
   try {
      await redis.multi().incr(`cache-version:${scope}`).expire(`cache-version:${scope}`, VERSION_TTL_SECONDS).exec();
   } catch (error) {
      console.error(`[Redis Cache] Gagal menaikkan versi "${scope}":`, error);
   }
};

export const forgetByRequest = async (request: FastifyRequest, removeLastSegment = false): Promise<number> => {
   let pattern = buildCachePattern(request);

   if (removeLastSegment) {
      pattern = pattern.replace(/\/[^/]+$/, "");
   }

   return forgetByPattern(`${pattern}*`);
};
