import type { FastifyPluginAsync } from "fastify";

export const userController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "/login/:username",
      {
         config: {
            aksesOperator: "umum",
            rateLimit: {
               max: 20,
               timeWindow: "1 minute",
            },
         },
         schema: {
            tags: ["Auth"],
            params: {
               type: "object",
               required: ["username"],
               properties: {
                  username: { type: "string", minLength: 1 },
               },
            },
         },
      },
      async (request, reply) => {
         const params = request.params as { username: string };

         const authUsername = request.user?.preferred_username;

         if (authUsername && authUsername !== params.username) {
            return reply.status(403).send({
               success: false,
               message: "Akses ditolak. Anda hanya dapat mengakses data akun sendiri",
            });
         }

         const data = await prisma.pengguna.findUnique({
            where: { username: params.username },
            select: {
               username: true,
               role_akses: true,
               pengguna_module_akses: {
                  select: {
                     module_slug: true,
                  },
               },
            },
         });

         return reply.send({
            success: !!data,
            data,
         });
      },
   );
};
