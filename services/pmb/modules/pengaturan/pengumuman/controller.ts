import type { FastifyInstance, FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { idPengumumanPmb, payloadPengumumanPmb } from "./schema";
import { hapusPengumuman, simpanPengumuman, ubahPengumuman } from "./service";

export const pengaturanPengumumanPmbController: FastifyPluginAsync = async (fastify: FastifyInstance) => {
   const { prisma } = fastify;

   fastify.get("", async (_request: FastifyRequest, reply: FastifyReply) =>
      reply.send({
         success: true,
         data: await prisma.pmb_pengumuman.findMany({
            orderBy: [{ tanggal_terbit: "desc" }, { create_at: "desc" }],
         }),
      }),
   );

   fastify.post(
      "",
      { schema: { tags: ["Pengaturan"], body: payloadPengumumanPmb } },
      async (request: FastifyRequest, reply: FastifyReply) => await simpanPengumuman(prisma, request, reply),
   );

   fastify.put(
      "/:id",
      { schema: { tags: ["Pengaturan"], params: idPengumumanPmb, body: payloadPengumumanPmb } },
      async (request: FastifyRequest, reply: FastifyReply) => await ubahPengumuman(prisma, request, reply),
   );

   fastify.delete(
      "/:id",
      { schema: { tags: ["Pengaturan"], params: idPengumumanPmb } },
      async (request: FastifyRequest, reply: FastifyReply) => await hapusPengumuman(prisma, request, reply),
   );
};
