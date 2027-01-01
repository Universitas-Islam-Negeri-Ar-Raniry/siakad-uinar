import type { FastifyReply } from "fastify";

export const sendUnauthorized = (reply: FastifyReply) =>
   reply.status(401).send({
      success: false,
      message: "Sesi login tidak valid",
   });
