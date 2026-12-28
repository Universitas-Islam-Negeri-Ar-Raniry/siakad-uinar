import { FastifyReply, FastifyRequest } from "fastify";
import {
   createFakultasRepository,
   deleteRepository,
   fakultasKodeUniqueRepository,
   fakultasKodeUniqueUpdateRepository,
   getAllRepository,
   getDetailRepository,
   syncPejabatRepository,
   updateFakultasRepository,
} from "./repository";
import { FakultasPayload } from "../../../../../types/fakultas";
import { sanitizeString } from "../../../../common/helper";
import { encode } from "html-entities";

export const getAllService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as any;

   const { data, total } = await getAllRepository(prisma, Number(query.limit), Number(query.page));

   return reply.send({
      success: true,
      data,
      total,
   });
};

export const createService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as FakultasPayload & {
      pejabat: {
         dekan: { value: string; label: string };
         wakil_dekan_1: { value: string; label: string };
         wakil_dekan_2: { value: string; label: string };
         wakil_dekan_3: { value: string; label: string };
         wakil_dekan_4: { value: string; label: string };
      };
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await fakultasKodeUniqueRepository(tx, sanitizeString(body.kode) ?? "");

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      const fakultas = await createFakultasRepository(tx, {
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         nama_en: sanitizeString(body.nama_en) ?? "",
         nama_singkat: sanitizeString(body.nama_singkat) ?? "",
         alamat: sanitizeString(body.alamat) ?? "",
         telepon: sanitizeString(body.telepon) ?? "",
         visi: sanitizeString(encode(body.visi)) ?? "",
         misi: sanitizeString(encode(body.misi)) ?? "",
         create_at: new Date(),
         user_modified: username,
      });

      await syncPejabatRepository(tx, {
         id_fakultas: fakultas.id,
         dekan: sanitizeString(body.pejabat.dekan.value) ?? "",
         nama_dekan: sanitizeString(body.pejabat.dekan.label)?.split(" - ")?.[1] ?? "",
         wakil_dekan_1: sanitizeString(body.pejabat.wakil_dekan_1.value) ?? "",
         nama_wakil_dekan_1: sanitizeString(body.pejabat.wakil_dekan_1.label)?.split(" - ")?.[1] ?? "",
         wakil_dekan_2: sanitizeString(body.pejabat.wakil_dekan_2.value) ?? "",
         nama_wakil_dekan_2: sanitizeString(body.pejabat.wakil_dekan_2.label)?.split(" - ")?.[1] ?? "",
         wakil_dekan_3: sanitizeString(body.pejabat.wakil_dekan_3.value) ?? "",
         nama_wakil_dekan_3: sanitizeString(body.pejabat.wakil_dekan_3.label)?.split(" - ")?.[1] ?? "",
         wakil_dekan_4: sanitizeString(body.pejabat.wakil_dekan_4.value) ?? "",
         nama_wakil_dekan_4: sanitizeString(body.pejabat.wakil_dekan_4.label)?.split(" - ")?.[1] ?? "",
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
   const id_fakultas = (request.params as { id: string })?.id;
   const body = request.body as FakultasPayload & {
      pejabat: {
         dekan: { value: string; label: string };
         wakil_dekan_1: { value: string; label: string };
         wakil_dekan_2: { value: string; label: string };
         wakil_dekan_3: { value: string; label: string };
         wakil_dekan_4: { value: string; label: string };
      };
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await fakultasKodeUniqueUpdateRepository(tx, sanitizeString(body.kode) ?? "", id_fakultas);

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      await updateFakultasRepository(tx, id_fakultas, {
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         nama_en: sanitizeString(body.nama_en) ?? "",
         nama_singkat: sanitizeString(body.nama_singkat) ?? "",
         alamat: sanitizeString(body.alamat) ?? "",
         telepon: sanitizeString(body.telepon) ?? "",
         visi: sanitizeString(encode(body.visi)) ?? "",
         misi: sanitizeString(encode(body.misi)) ?? "",
         create_at: new Date(),
         user_modified: username,
      });

      await syncPejabatRepository(tx, {
         id_fakultas: id_fakultas,
         dekan: sanitizeString(body.pejabat.dekan.value) ?? "",
         nama_dekan: sanitizeString(body.pejabat.dekan.label)?.split(" - ")?.[1] ?? "",
         wakil_dekan_1: sanitizeString(body.pejabat.wakil_dekan_1.value) ?? "",
         nama_wakil_dekan_1: sanitizeString(body.pejabat.wakil_dekan_1.label)?.split(" - ")?.[1] ?? "",
         wakil_dekan_2: sanitizeString(body.pejabat.wakil_dekan_2.value) ?? "",
         nama_wakil_dekan_2: sanitizeString(body.pejabat.wakil_dekan_2.label)?.split(" - ")?.[1] ?? "",
         wakil_dekan_3: sanitizeString(body.pejabat.wakil_dekan_3.value) ?? "",
         nama_wakil_dekan_3: sanitizeString(body.pejabat.wakil_dekan_3.label)?.split(" - ")?.[1] ?? "",
         wakil_dekan_4: sanitizeString(body.pejabat.wakil_dekan_4.value) ?? "",
         nama_wakil_dekan_4: sanitizeString(body.pejabat.wakil_dekan_4.label)?.split(" - ")?.[1] ?? "",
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

export const deleteService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const id_fakultas = (request.params as { id: string })?.id;

   await deleteRepository(prisma, id_fakultas);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const id_fakultas = (request.params as { id: string })?.id;

   const data = await getDetailRepository(prisma, id_fakultas);

   return reply.send({
      success: true,
      data,
   });
};
