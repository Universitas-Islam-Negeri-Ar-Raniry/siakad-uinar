import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { checkDuplicateUniqueRepository, createRepository, deleteRepository, getAllRepository, getOptionsRepository } from "./repository";
import { KomposisiNilaiProposalPayload } from "../../../../../types/komposisi_nilai_proposal";

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tingkat_pend: string };

   const IDTingkatPend = query.id_tingkat_pend.split(",").filter(Boolean);

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, IDTingkatPend),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as KomposisiNilaiProposalPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx) => {
      const unique = await checkDuplicateUniqueRepository(tx as PrismaClient, {
         id_tingkat_pend: body.id_tingkat_pend,
         id_unsur_nilai_proposal: body.id_unsur_nilai_proposal,
      });

      if (unique > 0) {
         validationError.errors.id_unsur_nilai_proposal = "Unsur nilai sudah terdaftar";
         return;
      }

      await createRepository(tx as PrismaClient, {
         id_tingkat_pend: body.id_tingkat_pend,
         id_unsur_nilai_proposal: body.id_unsur_nilai_proposal,
         user_modified: username,
         persentase: body.persentase,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern(`GET:/perkuliahan/proposal-tugas-akhir/komposisi-nilai?id_tingkat_pend=*`);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);

   await forgetByPattern(`GET:/perkuliahan/proposal-tugas-akhir/komposisi-nilai?id_tingkat_pend=*`);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};
