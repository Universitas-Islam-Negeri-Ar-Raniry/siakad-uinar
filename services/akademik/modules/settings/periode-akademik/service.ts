import { FastifyReply, FastifyRequest } from "fastify";
import {
   checkConstraintRepository,
   createPeriodeRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsRepository,
   updatePeriodeRepository,
} from "./repository";
import { sanitizeString } from "../../../common/helper";
import { PeriodePayload } from "../../../../types/periode";
import { TanggalPerkuliahanPayload } from "../../../../types/tanggal_perkuliahan";
import { querystring } from "../../../common/querystring";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { Isaktifstatusenum } from "../../../../types/isaktifstatusenum";

function periodeToLabel(periode: string | number): string {
   if (!periode) return "-";

   const value = String(periode);

   if (value.length !== 5) return value;

   const tahun = Number(value.slice(0, 4));
   const kodeSemester = value.slice(4);

   const semesterMap: Record<string, string> = {
      "1": "Ganjil",
      "2": "Genap",
      "3": "Pendek",
   };

   const semester = semesterMap[kodeSemester];

   if (!semester) return value;

   return `${tahun}/${tahun + 1} ${semester}`;
}

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const filter = {
      take: Number(query.limit),
      skip: Number(query.page) * Number(query.limit),
   };

   const data = await getAllRepository(prisma, filter);

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: number };

   const data = await getDetailRepository(prisma, Number(params.id));

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as PeriodePayload & TanggalPerkuliahanPayload;
   const username = request.user?.preferred_username;

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await checkConstraintRepository(tx, Number(body.id_periode));

      if (duplicate) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: {
               id_periode: "Kode sudah terdaftar",
            },
         });
      }

      const tanggal_awal_kuliah = sanitizeString(body.tanggal_awal_kuliah);
      const tanggal_akhir_kuliah = sanitizeString(body.tanggal_akhir_kuliah);

      await createPeriodeRepository(tx, {
         id_periode: Number(body.id_periode),
         nama: periodeToLabel(Number(body.id_periode)),
         status: "TIDAK_AKTIF",
         create_at: new Date(),
         user_modified: username,
         tanggal_awal_kuliah: tanggal_awal_kuliah ? new Date(tanggal_awal_kuliah) : undefined,
         tanggal_akhir_kuliah: tanggal_akhir_kuliah ? new Date(tanggal_akhir_kuliah) : undefined,
      });
   });

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: number };
   const body = request.body as PeriodePayload;
   const username = request.user?.preferred_username;

   await prisma.$transaction(async (tx: any) => {
      const tanggal_awal_kuliah = sanitizeString(body.tanggal_awal_kuliah);
      const tanggal_akhir_kuliah = sanitizeString(body.tanggal_akhir_kuliah);

      await updatePeriodeRepository(tx, Number(params.id), {
         id_periode: params.id,
         nama: periodeToLabel(Number(body.id_periode)),
         status: body.status as Isaktifstatusenum,
         update_at: new Date(),
         user_modified: username,
         tanggal_awal_kuliah: tanggal_awal_kuliah ? new Date(tanggal_awal_kuliah) : undefined,
         tanggal_akhir_kuliah: tanggal_akhir_kuliah ? new Date(tanggal_akhir_kuliah) : undefined,
      });
   });

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: number };

   await deleteRepository(prisma, Number(params.id));

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getOptionsService = async (prisma: PrismaClient, reply: FastifyReply) => {
   const data = await getOptionsRepository(prisma);

   return reply.send({
      success: true,
      data,
   });
};
