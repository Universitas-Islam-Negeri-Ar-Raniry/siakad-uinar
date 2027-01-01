import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../generated/prisma/client";
import { querystring } from "../../common/schema";
import { forgetByPattern, remember } from "../../helpers/redis/cache";
import { buildCacheKey } from "../../helpers/redis/cache-key";
import {
   checkDuplicateUsernameRepository,
   countProgramStudiRepository,
   createPenggunaModuleAksesRepository,
   createPenggunaProgramStudiRepository,
   createPenggunaRepository,
   deletePenggunaAksesRepository,
   deletePenggunaProgramStudiRepository,
   deletePenggunaRepository,
   getDetailRepository,
   getOpsiProgramStudiRepository,
   getPenggunaRepository,
   updatePenggunaRepository,
} from "./repository";
import { PenggunaPayload } from "../../../types/pengguna";
import { PenggunaModuleAksesPayload } from "../../../types/pengguna_module_akses";
import { Roleakses } from "../../../types/roleakses";

type IsianPengguna = PenggunaPayload & {
   pengguna_module_akses: Array<
      PenggunaModuleAksesPayload & {
         id: string;
         checked: boolean;
      }
   >;
   pengguna_program_studi?: string[];
};

// Prodi hanya berlaku untuk operator modul akademik; peran lain tidak dibatasi per prodi.
const periksaProgramStudi = async (prisma: PrismaClient, body: IsianPengguna): Promise<{ ids: string[]; pesan?: string }> => {
   const aksesAkademik = body.pengguna_module_akses?.some((item) => item.id === "akademik" && item.checked);

   if (body.role_akses !== "operator" || !aksesAkademik) {
      return { ids: [] };
   }

   const ids = [...new Set(body.pengguna_program_studi ?? [])];

   if (ids.length === 0) {
      return { ids, pesan: "Pilih minimal satu program studi" };
   }

   if ((await countProgramStudiRepository(prisma, ids)) !== ids.length) {
      return { ids, pesan: "Ada program studi yang tidak terdaftar. Muat ulang halaman lalu pilih kembali" };
   }

   return { ids };
};

const simpanProgramStudi = async (tx: PrismaClient, username: string, ids: string[], user_modified?: string) => {
   if (ids.length === 0) {
      return;
   }

   await createPenggunaProgramStudiRepository(
      tx,
      ids.map((id_program_studi) => ({ username, id_program_studi, user_modified })),
   );
};

export const getPenggunaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getPenggunaRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as IsianPengguna;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   const duplicateUsername = await checkDuplicateUsernameRepository(prisma, body.username);

   if (duplicateUsername > 0) {
      validationError.errors.username = "Username sudah terdaftar";
   }

   const programStudi = await periksaProgramStudi(prisma, body);

   if (programStudi.pesan) {
      validationError.errors.pengguna_program_studi = programStudi.pesan;
   }

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   const payloadPenggunaModule: PenggunaModuleAksesPayload[] = body.pengguna_module_akses
      .filter((e) => e.checked === true)
      .map((item) => ({
         username: body.username,
         module_slug: item.id,
      }));

   await prisma.$transaction(async (tx) => {
      await createPenggunaRepository(tx as PrismaClient, {
         username: body.username,
         role_akses: body.role_akses as Roleakses,
         user_modified: username,
      });

      await createPenggunaModuleAksesRepository(tx as PrismaClient, payloadPenggunaModule);

      await simpanProgramStudi(tx as PrismaClient, body.username, programStudi.ids, username);
   });

   await forgetByPattern("GET:/pengguna*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { username: string };
   const body = request.body as IsianPengguna;
   const user_modified = request.user?.preferred_username;

   const programStudi = await periksaProgramStudi(prisma, body);

   if (programStudi.pesan) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { pengguna_program_studi: programStudi.pesan },
      });
   }

   const payloadPenggunaModule: PenggunaModuleAksesPayload[] = body.pengguna_module_akses
      .filter((e) => e.checked === true)
      .map((item) => ({
         username: params.username,
         module_slug: item.id,
      }));

   await prisma.$transaction(async (tx) => {
      await updatePenggunaRepository(tx as PrismaClient, params.username, {
         role_akses: body.role_akses as Roleakses,
         user_modified,
      });

      await deletePenggunaAksesRepository(tx as PrismaClient, params.username);

      await createPenggunaModuleAksesRepository(tx as PrismaClient, payloadPenggunaModule);

      await deletePenggunaProgramStudiRepository(tx as PrismaClient, params.username);

      await simpanProgramStudi(tx as PrismaClient, params.username, programStudi.ids, user_modified);
   });

   await forgetByPattern("GET:/pengguna*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { username: string };

   await prisma.$transaction(async (tx) => {
      await deletePenggunaAksesRepository(tx as PrismaClient, params.username);
      await deletePenggunaProgramStudiRepository(tx as PrismaClient, params.username);
      await deletePenggunaRepository(tx as PrismaClient, params.username);
   });

   await forgetByPattern("GET:/pengguna*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { username: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.username),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOpsiProgramStudiService = async (prisma: PrismaClient, _request: FastifyRequest, reply: FastifyReply) => {
   const data = await getOpsiProgramStudiRepository(prisma);

   return reply.send({
      success: true,
      data,
   });
};
