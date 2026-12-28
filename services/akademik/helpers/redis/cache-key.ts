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
