import type { FastifyReply } from "fastify";

export const sendUnauthorized = (reply: FastifyReply) =>
   reply.status(401).send({
      success: false,
      message: "Sesi login tidak valid",
   });

export const sendNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data tidak ditemukan",
   });
