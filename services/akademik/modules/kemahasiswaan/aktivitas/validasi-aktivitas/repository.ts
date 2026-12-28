import { PrismaClient } from "../../../../../../generated/prisma/client";
import { riwayat_pendidikanWhereInput } from "../../../../../../generated/prisma/models";
import { AktivitasPrestasiPayload } from "../../../../../types/aktivitas_prestasi";
import { DateHelper } from "../../../../common/date";
import { querystring } from "../../../../common/querystring";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const aktivitasPrestasi = await prisma.aktivitas_prestasi.groupBy({
      by: ["id_riwayat_pendidikan"],
      take: filter.take,
      skip: filter.skip,
      orderBy: {
         id_riwayat_pendidikan: "asc",
      },
      where: {
         valid: {
            in: ["BELUM_DIVALIDASI", "TIDAK_VALID"],
         },
      },
   });

   const IDRiwayatPendidikan = aktivitasPrestasi?.map((item) => item.id_riwayat_pendidikan) ?? [];

   const where: riwayat_pendidikanWhereInput = {
      id: {
         in: IDRiwayatPendidikan,
      },
   };

   const queries = {
      data: prisma.riwayat_pendidikan.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: {
            id: true,
            nim: true,
            program_studi: {
               select: {
                  nama: true,
                  tingkat_pend: {
                     select: {
                        jenjang: true,
                     },
                  },
               },
            },
            mahasiswa: {
               select: {
                  nama_mahasiswa: true,
               },
            },
            angkatan: true,
         },
      }),
      total: prisma.riwayat_pendidikan.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   const queries = {
      riwayat_pendidikan: prisma.riwayat_pendidikan.findUnique({
         where: { id: id_riwayat_pendidikan },
         select: {
            nim: true,
            mahasiswa: {
               select: {
                  nama_mahasiswa: true,
               },
            },
            program_studi: {
               select: {
                  nama: true,
                  tingkat_pend: {
                     select: {
                        jenjang: true,
                     },
                  },
                  fakultas: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
            periode: {
               select: {
                  nama: true,
               },
            },
            status_semester: {
               take: 1,
               orderBy: { id_semester: "desc" },
               select: {
                  ipk: true,
                  semester: true,
               },
            },
         },
      }),
      aktivitas_prestasi: prisma.aktivitas_prestasi.findMany({
         orderBy: {
            id_periode: "desc",
         },
         where: {
            id_riwayat_pendidikan,
            valid: {
               in: ["BELUM_DIVALIDASI", "TIDAK_VALID"],
            },
         },
         include: {
            kelompok_aktivitas_mahasiswa: {
               select: {
                  nama: true,
                  poin: true,
               },
            },
            periode: {
               select: {
                  nama: true,
               },
            },
            tingkat_prestasi: {
               select: {
                  nama: true,
               },
            },
            peringkat_aktivitas: {
               select: {
                  nama: true,
               },
            },
            jenis_dokumen_pendukung: {
               select: {
                  nama: true,
               },
            },
         },
      }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const updateRepository = async (prisma: PrismaClient, payload: Array<Partial<AktivitasPrestasiPayload> & { id: string }>) => {
   return await prisma.$transaction(
      payload.map((item) =>
         prisma.aktivitas_prestasi.update({
            where: { id: item.id },
            data: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};
