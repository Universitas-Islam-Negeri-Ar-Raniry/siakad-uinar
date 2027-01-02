import type { FastifyReply, FastifyRequest } from "fastify";
import type { Prisma, PrismaClient } from "../../../generated/prisma/client";
import { sendUnauthorized } from "./respons";

/** Batas akses data perkuliahan: hanya kelas yang diajar dosen tersebut. */
export const diajarOleh = (nip: string) =>
   ({
      kelas_kuliah_dosen_pengajar: {
         some: {
            nip_dosen_pengajar: nip,
         },
      },
   }) satisfies Prisma.kelas_kuliahWhereInput;

/** Pilihan periode: hanya periode yang memiliki kelas dosen tersebut. */
export const getPeriodeMengajarService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nip = request.user?.preferred_username;

   if (!nip) {
      return sendUnauthorized(reply);
   }

   const data = await prisma.periode.findMany({
      where: {
         kelas_kuliah: {
            some: diajarOleh(nip),
         },
      },
      orderBy: {
         id_periode: "desc",
      },
      select: {
         id_periode: true,
         nama: true,
         status: true,
      },
   });

   return reply.send({
      success: true,
      data,
   });
};
