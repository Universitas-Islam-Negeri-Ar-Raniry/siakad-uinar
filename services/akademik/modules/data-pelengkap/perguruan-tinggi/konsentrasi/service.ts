import { FastifyReply, FastifyRequest } from "fastify";
import {
   checkDuplicateKodeRepository,
   checkUpdateDuplicateKodeRepository,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsRepository,
   updateRepository,
} from "./repository";
import { sanitizeString } from "../../../../common/helper";
import { KonsentrasiProgramStudiPayload } from "../../../../../types/konsentrasi_program_studi";

export const getAllService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as any;

   const data = await getAllRepository(prisma, Number(query.limit), Number(query.page));

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await getDetailRepository(prisma, params.id);

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as KonsentrasiProgramStudiPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await checkDuplicateKodeRepository(tx, body.id_program_studi, sanitizeString(body.kode) ?? "");

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      await createRepository(tx, {
         id_program_studi: body.id_program_studi,
         kode: sanitizeString(body.kode),
         nama: sanitizeString(body.nama),
         nama_en: sanitizeString(body.nama_en),
         create_at: new Date(),
         user_modified: username,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as any;
   const body = request.body as any;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await checkUpdateDuplicateKodeRepository(
         tx,
         params.id,
         body.id_program_studi,
         sanitizeString(body.kode) ?? "",
      );

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      await updateRepository(tx, params.id, {
         id_program_studi: body.id_program_studi,
         kode: sanitizeString(body.kode),
         nama: sanitizeString(body.nama),
         nama_en: sanitizeString(body.nama_en),
         update_at: new Date(),
         user_modified: username,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as any;

   await deleteRepository(prisma, params.id);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getOptionsService = async (prisma: any, reply: FastifyReply) => {
   const data = await getOptionsRepository(prisma);

   return reply.send({
      success: true,
      data: { program_studi: data },
   });
};
