import _ from "lodash";
import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode
         .findMany({
            orderBy: {
               id_periode: "desc",
            },
            select: {
               id_periode: true,
               nama: true,
               status: true,
            },
         })
         .then((rows) => rows.filter(({ id_periode }) => !id_periode.toString().endsWith("3"))),
      program_studi: prisma.program_studi.findMany({
         orderBy: [
            {
               tingkat_pend: {
                  jenjang: "asc",
               },
            },
            {
               nama: "asc",
            },
         ],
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
      status_mahasiswa: prisma.status_mahasiswa.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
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

export const getSectionDataRepository = async (
   prisma: PrismaClient,
   filter: { id_periode?: number; periode_masuk?: number; id_program_studi?: string },
) => {
   return await prisma.riwayat_pendidikan.groupBy({
      by: ["id_status_mahasiswa"],
      _count: {
         _all: true,
      },
      where: {
         ...(filter.id_periode &&
            filter.id_periode > 0 && {
               status_semester: {
                  some: {
                     id_semester: filter.id_periode,
                  },
               },
            }),
         ...(filter.periode_masuk &&
            filter.periode_masuk > 0 && {
               id_periode_masuk: filter.periode_masuk,
            }),
         ...(filter.id_program_studi && {
            id_prodi: filter.id_program_studi,
         }),
      },
   });
};

export const getDaftarStatusSemesterRepository = async (
   prisma: PrismaClient,
   filter: { id_periode?: number; periode_masuk?: number; id_program_studi?: string },
) => {
   const queries = {
      fakultas: prisma.fakultas.findMany({
         orderBy: [{ nama: "asc" }],
         select: {
            id: true,
            nama: true,
            program_studi: {
               orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
               select: {
                  id: true,
                  id_fakultas: true,
                  nama: true,
                  tingkat_pend: {
                     select: {
                        jenjang: true,
                     },
                  },
               },
            },
         },
      }),
      content: prisma.v_status_semester
         .findMany({
            where: {
               id_semester: filter.id_periode,
               ...(filter.periode_masuk &&
                  filter.periode_masuk > 0 && {
                     id_periode_masuk: filter.periode_masuk,
                  }),
               ...(filter.id_program_studi && {
                  id_prodi: filter.id_program_studi,
               }),
            },
         })
         .then((rows) => {
            const grouped = _.map(
               _.groupBy(rows, (item) => `${item.id_fakultas}-${item.id_prodi}`),
               (items) => ({
                  id_fakultas: items[0].id_fakultas,
                  id_prodi: items[0].id_prodi,
                  nama_fakultas: items[0].nama_fakultas,
                  nama_prodi: items[0].nama_prodi,
                  jenjang_prodi: items[0].jenjang_prodi,
                  id_semester: items[0].id_semester,

                  total_belum_status: _.sumBy(items, (item) => Number(item.total_belum_status)),
                  total_aktif: _.sumBy(items, (item) => Number(item.total_aktif)),
                  total_non_aktif: _.sumBy(items, (item) => Number(item.total_non_aktif)),
                  total_cuti: _.sumBy(items, (item) => Number(item.total_cuti)),
                  total_double_degree: _.sumBy(items, (item) => Number(item.total_double_degree)),
                  total_kampus_merdeka: _.sumBy(items, (item) => Number(item.total_kampus_merdeka)),
                  total_krs_belum_diajukan: _.sumBy(items, (item) => Number(item.total_krs_belum_diajukan)),
                  total_krs_belum_disetujui: _.sumBy(items, (item) => Number(item.total_krs_belum_disetujui)),
                  total_sedang_skripsi: _.sumBy(items, (item) => Number(item.total_sedang_skripsi)),
                  total_dropout: _.sumBy(items, (item) => Number(item.total_dropout)),
                  total_keluar: _.sumBy(items, (item) => Number(item.total_keluar)),
                  total_lulus: _.sumBy(items, (item) => Number(item.total_lulus)),
               }),
            );

            return _.keyBy(grouped, (item) => `${item.id_fakultas}-${item.id_prodi}`);
         }),
      // .then((rows) => _.keyBy(rows, (item) => `${item.id_fakultas}-${item.id_prodi}`)),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;

         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};
