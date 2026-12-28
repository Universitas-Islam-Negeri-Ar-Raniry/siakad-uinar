import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";
import { SlotWaktuPayload } from "../../../../../types/slot_waktu";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(utc);
dayjs.extend(customParseFormat);

export const getAllService = async (prisma: PrismaClient, reply: FastifyReply) => {
   const data = await getAllRepository(prisma);

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await getDetailRepository(prisma, params.id);

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as SlotWaktuPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   const parsed = dayjs(body.waktu, "HH:mm", true); // strict mode

   if (!parsed.isValid()) {
      validationError.errors.waktu = "Format waktu tidak valid";
      return;
   }

   const [hours, minutes] = (body.waktu as unknown as string).split(":").map(Number);
   const waktuDate = new Date(Date.UTC(1970, 0, 1, hours, minutes, 0));

   await createRepository(prisma, {
      waktu: waktuDate,
      jenis: body.jenis,
      create_at: new Date(),
      user_modified: username,
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as SlotWaktuPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   const parsed = dayjs(body.waktu, "HH:mm:ss", true); // strict mode

   if (!parsed.isValid()) {
      validationError.errors.waktu = "Format waktu tidak valid";
      return;
   }

   const [hours, minutes] = (body.waktu as unknown as string).split(":").map(Number);
   const waktuDate = new Date(Date.UTC(1970, 0, 1, hours, minutes, 0));

   await updateRepository(prisma, params.id, {
      waktu: waktuDate,
      jenis: body.jenis,
      update_at: new Date(),
      user_modified: username,
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};
