import { requireUniqueKey } from "../../../../common/helper";
import _ from "lodash";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { PembimbingAkademikPayload } from "../../../../../types/pembimbing_akademik";
import { DosenPembimbingPayload } from "../../../../../types/dosen_pembimbing";
import { DateHelper } from "../../../../common/date";
import { PeriodeBimbinganPayload } from "../../../../../types/periode_bimbingan";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      id_periode: number;
      search: string;
      angkatan: number;
   },
) => {
   const queries = {
      data: prisma.riwayat_pendidikan
         .findMany({
            take: filter.take,
            skip: filter.skip,
            where: {
               lulus_do: null,
               ...(filter.angkatan > 0 && {
                  angkatan: filter.angkatan,
               }),
               ...(filter.search && {
                  OR: [
                     {
                        nim: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                     {
                        mahasiswa: {
                           nama_mahasiswa: {
                              contains: filter.search,
                              mode: "insensitive",
                           },
                        },
                     },
                  ],
               }),
            },
            orderBy: {
               nim: "asc",
            },
            select: {
               id: true,
               nim: true,
               angkatan: true,
               mahasiswa: {
                  select: {
                     nama_mahasiswa: true,
                  },
               },
               status_semester: {
                  where: {
                     id_semester: filter.id_periode,
                  },
                  orderBy: {
                     semester: "desc",
                  },
                  select: {
                     semester: true,
                     sks_semester: true,
                     total_sks: true,
                     ips: true,
                     ipk: true,
                     status_mahasiswa: {
                        select: {
                           nama: true,
                        },
                     },
                  },
               },
               krs: {
                  where: {
                     id_periode: filter.id_periode,
                  },
                  select: {
                     status: true,
                  },
               },
               pembimbing_akademik: {
                  take: 1,
                  where: {
                     periode_bimbingan: {
                        id_periode: filter.id_periode,
                     },
                  },
                  orderBy: {
                     id: "desc",
                  },
                  select: {
                     periode_bimbingan: {
                        select: {
                           dosen_pembimbing: {
                              select: {
                                 nip: true,
                                 nama: true,
                              },
                           },
                        },
                     },
                  },
               },
            },
         })
         .then((data) => {
            return _.map(data, (item) => ({
               ...item,
               status_semester: item.status_semester[0] ?? null,
               krs: item.krs[0] ?? null,
               pembimbing_akademik: item.pembimbing_akademik[0] ?? null,
            }));
         }),
      total: prisma.riwayat_pendidikan.count({
         where: {
            lulus_do: null,
            ...(filter.angkatan > 0 && {
               angkatan: filter.angkatan,
            }),
            ...(filter.search && {
               OR: [
                  {
                     nim: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
                  {
                     mahasiswa: {
                        nama_mahasiswa: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
               ],
            }),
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

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode.findMany({
         take: 25,
         orderBy: {
            id_periode: "desc",
         },
         select: {
            id_periode: true,
            nama: true,
            status: true,
         },
      }),
      angkatan: prisma.riwayat_pendidikan.findMany({
         orderBy: {
            angkatan: "desc",
         },
         distinct: ["angkatan"],
         select: {
            angkatan: true,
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

export const syncDosenBimbinganRepository = async (prisma: PrismaClient, payload: DosenPembimbingPayload) => {
   return await prisma.dosen_pembimbing.upsert({
      where: { nip: requireUniqueKey(payload.nip, "nip") },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
      select: {
         id: true,
      },
   });
};

export const syncPeriodeBimbinganRepository = async (prisma: PrismaClient, payload: PeriodeBimbinganPayload) => {
   return await prisma.periode_bimbingan.upsert({
      where: {
         id_dosen_pembimbing_id_periode: {
            id_dosen_pembimbing: payload.id_dosen_pembimbing,
            id_periode: payload.id_periode,
         },
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
      select: {
         id: true,
      },
   });
};

export const syncPembimbingAkademikRepository = async (prisma: PrismaClient, payload: PembimbingAkademikPayload[]) => {
   return await prisma.$transaction(async (tx) => {
      await Promise.all(
         payload.map((item) =>
            tx.pembimbing_akademik.upsert({
               where: {
                  id_riwayat_pendidikan_id_periode_bimbingan: {
                     id_riwayat_pendidikan: item.id_riwayat_pendidikan,
                     id_periode_bimbingan: item.id_periode_bimbingan,
                  },
               },
               create: { ...item, create_at: DateHelper.now() },
               update: { ...item, update_at: DateHelper.now() },
            }),
         ),
      );
   });
};
