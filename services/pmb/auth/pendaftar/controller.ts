import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { fromNodeHeaders } from "better-auth/node";
import { AUTH_PENDAFTAR_PREFIX, authPendaftar } from "./better-auth";

/**
 * URL yang dilihat Better Auth: path lokal `/api/auth/x` dipasang ke base URL publiknya. Di belakang reverse proxy base
 * URL bisa berpath lain (mis. `https://host/api/pmb/api/auth`), dan router Better Auth mencocokkan path itu.
 */
export const urlUntukAuth = (baseURL: string, requestUrl: string): URL => {
   const sisa = requestUrl.startsWith(AUTH_PENDAFTAR_PREFIX) ? requestUrl.slice(AUTH_PENDAFTAR_PREFIX.length) : requestUrl;
   return new URL(`${baseURL.replace(/\/+$/, "")}${sisa}`);
};

/** Meneruskan /api/auth/* ke handler Better Auth (Fetch API). */
export const authPendaftarController: FastifyPluginAsync = async (fastify) => {
   const { baseURL } = await authPendaftar.$context;

   fastify.route({
      method: ["GET", "POST"],
      url: "/*",
      schema: { hide: true },
      handler: async (request: FastifyRequest, reply: FastifyReply) => {
         const url = urlUntukAuth(baseURL || `http://${request.headers.host}${AUTH_PENDAFTAR_PREFIX}`, request.url);
         const hasBody = request.method !== "GET" && request.body !== undefined && request.body !== null;

         const response = await authPendaftar.handler(
            new Request(url, {
               method: request.method,
               headers: fromNodeHeaders(request.headers),
               body: hasBody ? JSON.stringify(request.body) : undefined,
            }),
         );

         reply.status(response.status);
         response.headers.forEach((value, key) => {
            if (key !== "set-cookie") reply.header(key, value);
         });
         // Set-Cookie harus dikirim per cookie; forEach menggabungkannya dengan koma.
         const cookies = response.headers.getSetCookie();
         if (cookies.length > 0) reply.header("set-cookie", cookies);

         return reply.send(response.body ? await response.text() : null);
      },
   });
};
