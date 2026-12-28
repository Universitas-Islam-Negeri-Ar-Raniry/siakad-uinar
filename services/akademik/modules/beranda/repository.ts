import _ from "lodash";
import { PrismaClient } from "../../../../generated/prisma/client";
import { FilterValues } from "./schema";

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      angkatan: prisma.riwayat_pendidikan.groupBy({
         by: ["angkatan"],
         orderBy: {
            angkatan: "desc",
         },
      }),
      fakultas: prisma.fakultas.findMany({
         orderBy: {
            nama: "asc",
         },
         select: {
            id: true,
            nama: true,
         },
      }),
      program_studi: prisma.program_studi.findMany({
         orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
         select: {
            id: true,
            nama: true,
            id_fakultas: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
         },
      }),
      tingkat_pend: prisma.tingkat_pend.findMany({
         orderBy: {
            jenjang: "asc",
         },
         select: {
            id: true,
            jenjang: true,
            masa_studi: true,
         },
         where: {
            jenjang: {
               notIn: ["D3", "D4"],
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

export const getRingkasanKTWRepository = async (prisma: PrismaClient, filter: FilterValues) => {
   return await prisma.$transaction(async (tx) => {
      return await tx.v_statistik_ktw.groupBy({
         by: "angkatan",
         where: {
            ...(filter.angkatan && {
               angkatan: filter.angkatan,
            }),
            ...(filter.jenjang && {
               id_jenjang_pend: filter.jenjang,
            }),
            ...(filter.id_fakultas && {
               id_fakultas: filter.id_fakultas,
            }),
            ...(filter.id_program_studi && {
               id_prodi: filter.id_program_studi,
            }),
         },
         _sum: {
            total_lulus: true,
            lulus_tepat_waktu: true,
            total_riwayat_pendidikan: true,
            lancar_sks: true,
            lulus_terlambat: true,
            cuti: true,
            non_aktif: true,
         },
         _avg: {
            rata_rata_masa_studi: true,
         },
      });
   });
};

export const getTrenKelulusanRepository = async (prisma: PrismaClient, filter: FilterValues) => {
   return await prisma.v_statistik_ktw.groupBy({
      by: ["angkatan"],
      take: 5,
      orderBy: { angkatan: "desc" },
      where: {
         ...(filter.angkatan && {
            angkatan: {
               lte: filter.angkatan,
            },
         }),
         ...(filter.jenjang && {
            id_jenjang_pend: filter.jenjang,
         }),
         ...(filter.id_fakultas && {
            id_fakultas: filter.id_fakultas,
         }),
         ...(filter.id_program_studi && {
            id_prodi: filter.id_program_studi,
         }),
      },
      _sum: {
         total_riwayat_pendidikan: true,
         total_lulus: true,
         lulus_tepat_waktu: true,
         lulus_terlambat: true,
         cuti: true,
         non_aktif: true,
      },
      _avg: {
         rata_rata_masa_studi: true,
         rata_rata_ipk_lulus_tepat_waktu: true,
         rata_rata_ipk_lulus_terlambat: true,
      },
   });
};

export const getPeringkatKTWProdiRepository = async (prisma: PrismaClient, filter: FilterValues) => {
   const [programStudi, daftarFakultas] = await Promise.all([
      prisma.program_studi.findMany({
         select: {
            id: true,
            nama: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
         },
      }),
      prisma.fakultas.findMany({
         select: {
            id: true,
            nama: true,
         },
      }),
   ]);

   const groupProdi = _.keyBy(programStudi, "id");
   const groupFakultas = _.keyBy(daftarFakultas, "id");

   const results = await prisma.v_statistik_ktw.findMany({
      where: {
         ...(filter.angkatan && {
            angkatan: filter.angkatan,
         }),
         ...(filter.jenjang && {
            id_jenjang_pend: filter.jenjang,
         }),
         ...(filter.id_fakultas && {
            id_fakultas: filter.id_fakultas,
         }),
      },
      orderBy: {
         lulus_tepat_waktu: "desc",
      },
   });

   return results
      ?.map((item) => {
         const prodi = item.id_prodi ? groupProdi[item.id_prodi] : undefined;
         const fakultas = item.id_fakultas ? groupFakultas[item.id_fakultas] : undefined;

         const ktw_rate =
            Number(item.total_riwayat_pendidikan) > 0 ? (Number(item.lulus_tepat_waktu) / Number(item.total_riwayat_pendidikan)) * 100 : 0;

         const diff_target_ktw = ktw_rate - 60;

         return {
            ...item,
            nama_prodi: prodi?.nama,
            jenjang_prodi: prodi?.tingkat_pend.jenjang,
            nama_fakultas: fakultas?.nama,
            ktw_rate,
            diff_target_ktw,
         };
      })
      ?.sort((a, b) => b.ktw_rate - a.ktw_rate);
};
