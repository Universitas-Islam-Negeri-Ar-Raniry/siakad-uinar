import { FastifyRequest } from "fastify";

export const buildCacheKey = (request: FastifyRequest): string => {
   const url = new URL(request.url, "http://localhost");

   const params = [...url.searchParams.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join("&");

   return `${request.method}:${url.pathname}${params ? `?${params}` : ""}`;
};

export const buildCachePattern = (request: FastifyRequest): string => {
   const url = new URL(request.url, "http://localhost");

   return `GET:${url.pathname}*`;
};

/**
 * Cakupan nomor versi cache untuk data mahasiswa yang berubah saat KRS-nya berubah
 * (pengisian KRS, riwayat KRS, kurikulum, jadwal). Lihat getCacheVersion/bumpCacheVersion.
 */
export const krsCacheScope = (nim: string): string => `krs:${nim}`;
