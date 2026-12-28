import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";

const DAFTAR_HARI = [1, 2, 3, 4, 5, 6, 7];

const tanggalKeUtc = (tanggal: Date | string) => {
   if (typeof tanggal === "string") {
      return new Date(`${tanggal.slice(0, 10)}T00:00:00.000Z`);
   }
   return new Date(Date.UTC(tanggal.getUTCFullYear(), tanggal.getUTCMonth(), tanggal.getUTCDate()));
};

const isodow = (tanggal: Date) => (tanggal.getUTCDay() === 0 ? 7 : tanggal.getUTCDay());

export const getPeriodeAktifRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      select: {
         id_periode: true,
      },
   });
};

export const getJadwalRepository = async (
   prisma: PrismaClient,
   id_periode: number,
   search?: string,
   id_fakultas?: string,
   id_program_studi?: string,
) => {
   return await prisma.kelas_kuliah_jadwal.findMany({
      where: {
         id_periode,
         id_ruang_kuliah: {
            not: null,
         },
         ...(search && {
            OR: [
               {
                  ruang_kuliah: {
                     kode: {
                        contains: search,
                        mode: "insensitive",
                     },
                  },
               },
               {
                  ruang_kuliah: {
                     nama: {
                        contains: search,
                        mode: "insensitive",
                     },
                  },
               },
            ],
         }),
         ...(id_fakultas && {
            ruang_kuliah: {
               id_fakultas,
            },
         }),
         ...(id_program_studi && {
            ruang_kuliah: {
               id_program_studi,
            },
         }),
      },
      select: {
         id_ruang_kuliah: true,
         tanggal: true,
      },
   });
};

const hitungPenggunaanPerHari = (rows: { id_ruang_kuliah: string | null; tanggal: Date | string | null }[]) => {
   const penggunaan = new Map<string, Record<number, number>>();

   for (const row of rows) {
      if (row.id_ruang_kuliah === null || !row.tanggal) {
         continue;
      }

      const hari = isodow(tanggalKeUtc(row.tanggal));
      const catatan = penggunaan.get(row.id_ruang_kuliah) ?? {};
      catatan[hari] = (catatan[hari] ?? 0) + 1;
      penggunaan.set(row.id_ruang_kuliah, catatan);
   }

   return penggunaan;
};

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: Omit<querystring, "id_program_studi"> & { id_periode: number; id_fakultas?: string; id_program_studi: string },
) => {
   const queries = {
      data: prisma.ruang_kuliah.findMany({
         take: filter.limit,
         skip: Number(filter.page) * Number(filter.limit),
         where: {
            ...(filter.search && {
               OR: [
                  {
                     kode: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
                  {
                     nama: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
               ],
            }),
            ...(filter.id_fakultas && {
               id_fakultas: filter.id_fakultas,
            }),
            ...(filter.id_program_studi && {
               id_program_studi: filter.id_program_studi,
            }),
         },
         select: {
            id: true,
            kode: true,
            nama: true,
            fakultas: {
               select: {
                  nama: true,
               },
            },
            program_studi: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      total: prisma.ruang_kuliah.count({
         where: {
            ...(filter.search && {
               OR: [
                  {
                     kode: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
                  {
                     nama: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
               ],
            }),
            ...(filter.id_fakultas && {
               id_fakultas: filter.id_fakultas,
            }),
            ...(filter.id_program_studi && {
               id_program_studi: filter.id_program_studi,
            }),
         },
      }),
      jadwal: filter.id_periode
         ? getJadwalRepository(prisma, Number(filter.id_periode), String(filter.search), filter.id_fakultas, filter.id_program_studi)
         : Promise.resolve([]),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   const { data, total, jadwal } = Object.fromEntries(entries) as {
      data: Awaited<typeof queries.data>;
      total: Awaited<typeof queries.total>;
      jadwal: Awaited<typeof queries.jadwal>;
   };

   const penggunaan = hitungPenggunaanPerHari(jadwal);

   const dataDenganPenggunaan = data.map((ruang) => {
      const catatan = penggunaan.get(ruang.id) ?? {};

      return {
         ...ruang,
         penggunaan: Object.fromEntries(DAFTAR_HARI.map((hari) => [String(hari), catatan[hari] ?? 0])),
      };
   });

   return { data: dataDenganPenggunaan, total };
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode.findMany({
         orderBy: {
            id_periode: "desc",
         },
         select: {
            id_periode: true,
            nama: true,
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
      progam_studi: prisma.program_studi.findMany({
         orderBy: [
            {
               tingkat_pend: { jenjang: "asc" },
            },
            { nama: "asc" },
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
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};
