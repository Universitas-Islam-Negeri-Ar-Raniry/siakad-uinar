import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../generated/prisma/client";
import { getOptionsRepository, getPeringkatKTWProdiRepository, getRingkasanKTWRepository, getTrenKelulusanRepository } from "./repository";
import { remember } from "../../helpers/redis/cache";
import { buildCacheKey } from "../../helpers/redis/cache-key";
import { FilterValues } from "./schema";

const TARGET_KTW = 60;

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: () => getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getRingkasanKTWService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as FilterValues;

   const filter = {
      angkatan: Number(query.angkatan),
      jenjang: query.jenjang || undefined,
      id_fakultas: query.id_fakultas || undefined,
      id_program_studi: query.id_program_studi || undefined,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const [results, tren_kelulusan] = await Promise.all([
            getRingkasanKTWRepository(prisma, filter),
            getTrenKelulusanRepository(prisma, filter),
         ]);

         const statistik = results?.[0] ?? {};

         const total_lulus = Number(statistik?._sum?.total_lulus) ?? 0;
         const lulus_tepat_waktu = Number(statistik?._sum?.lulus_tepat_waktu) ?? 0;
         const total_mahasiswa = Number(statistik?._sum?.total_riwayat_pendidikan) ?? 0;
         const lancar_sks = Number(statistik?._sum?.lancar_sks) ?? 0;
         const rata_rata_masa_studi = Number(statistik?._avg?.rata_rata_masa_studi) ?? 0;
         const lulus_terlambat = Number(statistik?._sum?.lulus_terlambat) ?? 0;

         const ktw_rate = total_mahasiswa > 0 ? (lulus_tepat_waktu / total_mahasiswa) * 100 : 0;

         const diff_target_ktw = ktw_rate - TARGET_KTW;

         const is_above_target_ktw = diff_target_ktw >= 0;

         return {
            lulus_terlambat,
            total_lulus,
            lulus_tepat_waktu,
            total_mahasiswa,
            rata_rata_masa_studi,
            ktw_rate,
            diff_target_ktw,
            is_above_target_ktw,
            target_ktw: TARGET_KTW,
            lancar_sks,
            tren_kelulusan:
               tren_kelulusan.map((item) => {
                  const _sum = item._sum;

                  const total = Number(_sum?.total_riwayat_pendidikan) ?? 0;

                  return {
                     ..._sum,
                     ...item._avg,
                     angkatan: item.angkatan,
                     persentase_lulus_tepat_waktu: Number((total > 0 ? (Number(_sum?.lulus_tepat_waktu) / total) * 100 : 0).toFixed(2)),
                     persentase_lulus_terlambat: Number((total > 0 ? (Number(_sum?.lulus_terlambat) / total) * 100 : 0).toFixed(2)),
                  };
               }) ?? [],
         };
      },
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getPeringkatKTWProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as FilterValues;

   const filter = {
      angkatan: Number(query.angkatan),
      jenjang: query.jenjang || undefined,
      id_fakultas: query.id_fakultas || undefined,
   };

   const data = await getPeringkatKTWProdiRepository(prisma, filter);

   return reply.send({
      success: true,
      data,
   });
};
