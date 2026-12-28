import { FastifyReply, FastifyRequest } from "fastify";
import { getAllRepository } from "./repository";
import { querystring } from "../../../../common/querystring";
import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const data = await getAllRepository(prisma, Number(query.limit), Number(query.page));

   return reply.send({
      success: true,
      ...data,
   });
};
