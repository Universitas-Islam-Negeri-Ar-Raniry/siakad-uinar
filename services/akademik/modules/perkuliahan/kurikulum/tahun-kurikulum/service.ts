import { FastifyReply, FastifyRequest } from "fastify";
import {
   checkKurikulumUnique,
   checkUpdateKurikulumUnique,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailOBERepository,
   getDetailRepository,
   getOptionsRepository,
   syncOBEKurikulumProdi,
   updateRepository,
} from "./repository";
import { sanitizeString } from "../../../../common/helper";
import { querystring } from "../../../../common/querystring";
import { TahunKurikulumPayload } from "../../../../../types/tahun_kurikulum";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { JenisKurikulum } from "../../../../../types/jenis_kurikulum";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit);
   const skip = Number(take) * Number(query.page);

   const data = await getAllRepository(prisma, take, skip);

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailOBEService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const { program_studi, obe } = await getDetailOBERepository(prisma, params.id);

   // Langkah 1: Indexing data OBE ke dalam Map/Object untuk lookup O(1)
   const obeLookup = (obe as any[]).reduce(
      (acc, curr) => {
         acc[curr.id_program_studi] = curr;
         return acc;
      },
      {} as Record<string, any>,
   );

   // Langkah 2: Mapping dengan key utama adalah id_program_studi
   const mappingOBE = (program_studi as any[]).reduce(
      (acc, prodi) => {
         const data = obeLookup[prodi.id];

         acc[prodi.id] = {
            jenis: data?.jenis === "OBE",
            cpl: data?.target_cpl ?? "",
            cpmk: data?.target_cpmk ?? "",
         };

         return acc;
      },
      {} as Record<string, any>,
   );

   return reply.send({
      success: true,
      data: {
         program_studi,
         obe: mappingOBE, // Sekarang strukturnya: { "ID_PRODI": { jenis, cpl, cpmk } }
      },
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
   const body = request.body as TahunKurikulumPayload;
   const username = request.user?.preferred_username;

   await prisma.$transaction(async (tx) => {
      const duplicate = await checkKurikulumUnique(tx as PrismaClient, body.tahun, body.id_periode);

      if (duplicate) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: {
               tahun: "Tahun sudah terdaftar",
            },
         });
      }

      await createRepository(tx as PrismaClient, {
         tahun: body.tahun,
         tanggal_awal: new Date(body.tanggal_awal),
         tanggal_akhir: new Date(body.tanggal_akhir),
         id_periode: body.id_periode,
         keterangan: sanitizeString(body.keterangan) ?? "",
         create_at: new Date(),
         user_modified: username,
      });
   });

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as TahunKurikulumPayload;
   const username = request.user?.preferred_username;

   await prisma.$transaction(async (tx) => {
      const duplicate = await checkUpdateKurikulumUnique(tx as PrismaClient, params.id, body.tahun, body.id_periode);

      if (duplicate) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: {
               tahun: "Tahun sudah terdaftar",
            },
         });
      }

      await updateRepository(tx as PrismaClient, params.id, {
         tahun: body.tahun,
         tanggal_awal: new Date(body.tanggal_awal),
         tanggal_akhir: new Date(body.tanggal_akhir),
         id_periode: body.id_periode,
         keterangan: sanitizeString(body.keterangan) ?? "",
         update_at: new Date(),
         user_modified: username,
      });
   });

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

export const getOptionsService = async (prisma: any, reply: FastifyReply) => {
   const data = await getOptionsRepository(prisma);

   return reply.send({
      success: true,
      data,
   });
};

export const updateOBEService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as {
      obe: Record<
         string,
         {
            jenis: boolean;
            cpl: number | string;
            cpmk: number | string;
         }
      >;
   };
   const username = request.user?.preferred_username;

   const payload = Object.keys(body.obe).map((id_program_studi) => {
      const cpl = body.obe[id_program_studi].cpl;
      const cpmk = body.obe[id_program_studi].cpmk;

      return {
         id_tahun_kurikulum: params.id,
         id_program_studi,
         jenis: (body.obe[id_program_studi].jenis ? "OBE" : "NON_OBE") as JenisKurikulum,
         target_cpl: cpl === "" || cpl == null ? undefined : Number(cpl),
         target_cpmk: cpmk === "" || cpmk == null ? undefined : Number(cpmk),
         user_modified: username,
      };
   });

   await syncOBEKurikulumProdi(prisma, payload);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};
