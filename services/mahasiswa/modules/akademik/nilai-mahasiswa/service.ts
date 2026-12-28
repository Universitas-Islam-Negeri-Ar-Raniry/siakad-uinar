import { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { getNilaiKrsRepository, getRencanaEvaluasiRepository, getRiwayatPendidikanRepository } from "./repository";

/**
 * Satu item pada kolom JSON krs_detail.nilai_detail.
 * Bentuknya mengikuti schema penilaian kelas kuliah di service akademik.
 */
interface NilaiDetailItem {
   id_rencana_evaluasi: string | null;
   bobot: number | null;
   nilai: number | null;
}

interface KomponenNilai {
   komponen: string;
   bobot: Prisma.Decimal | number | null;
   nilai: number | null;
}

type RencanaEvaluasi = Awaited<ReturnType<typeof getRencanaEvaluasiRepository>>[number];

const toNullableNumber = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);

const toNullableString = (value: unknown): string | null => (typeof value === "string" && value !== "" ? value : null);

const parseNilaiDetail = (value: Prisma.JsonValue | null): NilaiDetailItem[] => {
   if (!Array.isArray(value)) {
      return [];
   }

   return value.flatMap((item) => {
      if (typeof item !== "object" || item === null || Array.isArray(item)) {
         return [];
      }

      return [
         {
            id_rencana_evaluasi: toNullableString(item.id_rencana_evaluasi),
            bobot: toNullableNumber(item.bobot),
            nilai: toNullableNumber(item.nilai),
         },
      ];
   });
};

const toKomponenNilai = (item: NilaiDetailItem, rencanaEvaluasi: Map<string, RencanaEvaluasi>): KomponenNilai => {
   const rencana = item.id_rencana_evaluasi ? rencanaEvaluasi.get(item.id_rencana_evaluasi) : undefined;

   return {
      komponen: rencana?.unsur_nilai.nama ?? "-",
      bobot: rencana?.bobot ?? item.bobot,
      nilai: item.nilai,
   };
};

export const getNilaiMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return reply.status(401).send({
         success: false,
         message: "Sesi login tidak valid",
      });
   }

   const data = await remember({
      // Data bersifat per mahasiswa, NIM wajib masuk ke cache key.
      key: `${buildCacheKey(request)}:${nim}`,
      callback: async () => {
         const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

         if (!riwayatPendidikan) {
            return null;
         }

         const krs = await getNilaiKrsRepository(prisma, riwayatPendidikan.id);

         const krsWithNilaiDetail = krs.map((item) => ({
            ...item,
            krs_detail: item.krs_detail.map((detail) => ({
               ...detail,
               nilai_detail: parseNilaiDetail(detail.nilai_detail),
            })),
         }));

         const idRencanaEvaluasi = [
            ...new Set(
               krsWithNilaiDetail.flatMap((item) =>
                  item.krs_detail.flatMap((detail) => detail.nilai_detail.flatMap((nilai) => nilai.id_rencana_evaluasi ?? [])),
               ),
            ),
         ];

         const rencanaEvaluasi = new Map(
            (await getRencanaEvaluasiRepository(prisma, idRencanaEvaluasi)).map((item) => [item.id, item] as const),
         );

         return krsWithNilaiDetail.map(({ krs_detail, ...item }) => ({
            ...item,
            krs_detail: krs_detail.map(({ nilai_detail, ...detail }) => ({
               ...detail,
               komponen_nilai: nilai_detail.map((nilai) => toKomponenNilai(nilai, rencanaEvaluasi)),
            })),
         }));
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
