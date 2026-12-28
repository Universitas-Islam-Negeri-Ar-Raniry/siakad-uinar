import { FastifyReply } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getAllService = async (prisma: PrismaClient, reply: FastifyReply) => {
   const data = await prisma.sync_job.findMany({
      where: {
         status: {
            in: ["processing", "queued"],
         },
      },
   });

   return reply.send({
      success: true,
      data,
   });
};
