import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper, formatJam } from "../../../helpers/date";
import { getCacheVersion, remember } from "../../../helpers/redis/cache";
import { buildCacheKey, krsCacheScope } from "../../../helpers/redis/cache-key";
import { getRiwayatKrsRepository, getRiwayatPendidikanRepository } from "./repository";

type RiwayatKrs = Awaited<ReturnType<typeof getRiwayatKrsRepository>>[number];

const mapRiwayatKrs = (krs: RiwayatKrs) => ({
   ...krs,
   krs_detail: krs.krs_detail.map((detail) => ({
      ...detail,
      kelas_kuliah: {
         ...detail.kelas_kuliah,
         kelas_kuliah_jadwal: detail.kelas_kuliah.kelas_kuliah_jadwal.map((jadwal) => ({
            tanggal: DateHelper.toISODate(jadwal.tanggal),
            jam_mulai: {
               waktu: formatJam(jadwal.jam_mulai?.waktu),
            },
            jam_selesai: {
               waktu: formatJam(jadwal.jam_selesai?.waktu),
            },
         })),
      },
   })),
});

export const getRiwayatKrsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return reply.status(401).send({
         success: false,
         message: "Sesi login tidak valid",
      });
   }

   const data = await remember({
      // Data bersifat per mahasiswa, NIM wajib masuk ke cache key.
      key: `${buildCacheKey(request)}:${nim}:v${await getCacheVersion(krsCacheScope(nim))}`,
      callback: async () => {
         const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

         if (!riwayatPendidikan) {
            return null;
         }

         const results = await getRiwayatKrsRepository(prisma, riwayatPendidikan.id);

         return results.map(mapRiwayatKrs);
      },
   });

   if (!data) {
      return reply.status(404).send({
         success: false,
         message: "Data tidak ditemukan",
      });
   }

   return reply.send({
      success: true,
      data,
   });
};
