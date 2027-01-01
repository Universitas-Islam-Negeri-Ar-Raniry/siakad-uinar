import { createHash } from "node:crypto";
import { FastifyRequest } from "fastify";

/** Operator dengan prodi berbeda tidak boleh berbagi isi cache. Ditaruh di akhir agar pola penghapusan tetap cocok. */
const akhiranCakupan = (cakupan?: string[]) =>
   cakupan
      ? `#prodi=${createHash("sha256")
           .update([...cakupan].sort().join(","))
           .digest("hex")
           .slice(0, 32)}`
      : "";

export const buildCacheKey = (request: FastifyRequest): string => {
   const url = new URL(request.url, "http://localhost");

   const params = [...url.searchParams.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join("&");

   return `${request.method}:${url.pathname}${params ? `?${params}` : ""}${akhiranCakupan(request.cakupanProdi)}`;
};

export const buildCachePattern = (request: FastifyRequest): string => {
   const url = new URL(request.url, "http://localhost");

   return `GET:${url.pathname}*`;
};
