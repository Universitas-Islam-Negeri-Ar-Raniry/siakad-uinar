import type { FastifyReply, FastifyRequest } from "fastify";
import type { PrismaClient } from "../../../../../generated/prisma/client";
import { formatTanggal } from "../../../helpers/date";
import { getIdPeriodeAktif } from "../../../helpers/periode";
import { getAllRepository, getOptionsRepository } from "./repository";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_periode?: number };
   const idPeriode = query.id_periode ?? (await getIdPeriodeAktif(prisma));
   const results = idPeriode ? await getAllRepository(prisma, idPeriode) : [];

   return reply.send({
      success: true,
      data: results.map((item) => ({
         ...item,
         tanggal_mulai: formatTanggal(item.tanggal_mulai),
         tanggal_selesai: formatTanggal(item.tanggal_selesai),
      })),
   });
};

export const getOptionsService = async (prisma: PrismaClient, _request: FastifyRequest, reply: FastifyReply) => {
   return reply.send({
      success: true,
      data: await getOptionsRepository(prisma),
   });
};
