import { Prisma } from "../../../../../../generated/prisma/browser";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { KrsDetailPayload } from "../../../../../types/krs_detail";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: { take: number; skip: number; search: string; id_tahun_kurikulum: string; id_program_studi: string; id_periode: number },
) => {
   const periode = await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      select: {
         id_periode: true,
      },
   });

   const queries = {
      data: prisma.kelas_kuliah.findMany({
         take: filter.take,
         skip: filter.skip,
         orderBy: {
            id_periode: "desc",
         },
         where: {
            id_periode: periode?.id_periode,
            kunci_nilai: "TIDAK",
            terisi: {
               gt: 0,
            },
            ...(filter.search && {
               OR: [
                  {
                     nama: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
                  {
                     matakuliah: {
                        kode: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
                  {
                     matakuliah: {
                        nama: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
               ],
            }),
            ...(filter.id_tahun_kurikulum && {
               id_tahun_kurikulum: filter.id_tahun_kurikulum,
            }),
            ...(filter.id_program_studi && {
               id_program_studi: filter.id_program_studi,
            }),
            ...(filter.id_periode > 0 && {
               id_periode: filter.id_periode,
            }),
         },
         select: {
            id: true,
            tahun_kurikulum: {
               select: {
                  tahun: true,
                  skala_nilai_kurikulum: {
                     where: {
                        is_default: "IYA",
                     },
                     select: {
                        skala_nilai: {
                           select: {
                              grade: true,
                              nilai_atas: true,
                              bobot: true,
                           },
                        },
                     },
                  },
               },
            },
            periode: {
               select: {
                  nama: true,
               },
            },
            matakuliah: {
               select: {
                  kode: true,
                  nama: true,
                  sks: true,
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
               },
            },
            nama: true,
            kelas_kuliah_dosen_pengajar: {
               select: {
                  nip_dosen_pengajar: true,
                  nama_dosen_pengajar: true,
               },
            },
            terisi: true,
         },
      }),
      total: prisma.kelas_kuliah.count({
         where: {
            id_periode: periode?.id_periode,
            kunci_nilai: "TIDAK",
            terisi: {
               gt: 0,
            },
            ...(filter.search && {
               OR: [
                  {
                     nama: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
                  {
                     matakuliah: {
                        kode: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
                  {
                     matakuliah: {
                        nama: {
                           contains: filter.search,
                           mode: "insensitive",
                        },
                     },
                  },
               ],
            }),
            ...(filter.id_tahun_kurikulum && {
               id_tahun_kurikulum: filter.id_tahun_kurikulum,
            }),
            ...(filter.id_program_studi && {
               id_program_studi: filter.id_program_studi,
            }),
            ...(filter.id_periode > 0 && {
               id_periode: filter.id_periode,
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
      program_studi: prisma.program_studi.findMany({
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
      kurikulum: prisma.tahun_kurikulum.findMany({
         orderBy: {
            tahun: "desc",
         },
         select: {
            id: true,
            tahun: true,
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

export const getDaftarKelasPemutihanNilaiRepository = async (prisma: PrismaClient, lastID?: string) => {
   const periode = await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      select: {
         id_periode: true,
         nama: true,
      },
   });

   const kelas = await prisma.kelas_kuliah.findFirst({
      orderBy: {
         id: "asc",
      },
      where: {
         id_periode: periode?.id_periode,
         kunci_nilai: "TIDAK",
         ...(lastID && {
            id: {
               gt: lastID,
            },
         }),
      },
      select: {
         id: true,
         krs_detail: {
            select: {
               id_krs: true,
               id_kelas_kuliah: true,
               nilai_angka: true,
               nilai_bobot: true,
               nilai_huruf: true,
               nilai_indeks: true,
            },
         },
         tahun_kurikulum: {
            select: {
               skala_nilai_kurikulum: {
                  where: {
                     is_default: "IYA",
                  },
                  select: {
                     skala_nilai: {
                        select: {
                           grade: true,
                           bobot: true,
                           nilai_atas: true,
                        },
                     },
                  },
               },
            },
         },
         matakuliah: {
            select: {
               sks: true,
            },
         },
      },
   });

   return {
      ...kelas,
      tahun_kurikulum: {
         ...kelas?.tahun_kurikulum,
         skala_nilai_kurikulum: {
            skala_nilai: {
               grade: kelas?.tahun_kurikulum?.skala_nilai_kurikulum?.[0]?.skala_nilai?.grade ?? "",
               bobot: kelas?.tahun_kurikulum?.skala_nilai_kurikulum?.[0]?.skala_nilai?.bobot ?? "",
               nilai_atas: kelas?.tahun_kurikulum?.skala_nilai_kurikulum?.[0]?.skala_nilai?.nilai_atas ?? "",
            },
         },
      },
   };
};

export const updatePemutihanNilaiRepository = async (prisma: PrismaClient, payload: KrsDetailPayload[]) => {
   return await prisma.$transaction(async (tx) => {
      const now = DateHelper.now();
      /** * Update KRS Detail */
      await Promise.all(
         payload.map((item) =>
            tx.krs_detail.update({
               where: { id_krs_id_kelas_kuliah: { id_krs: item.id_krs, id_kelas_kuliah: item.id_kelas_kuliah } },
               data: { ...item, nilai_detail: item.nilai_detail as Prisma.InputJsonValue, update_at: now },
            }),
         ),
      );

      /** * Kunci kelas kuliah */
      const IDKelasKuliah = [...new Set(payload.map((item) => item.id_kelas_kuliah))];
      if (IDKelasKuliah.length > 0) {
         await tx.kelas_kuliah.updateMany({ where: { id: { in: IDKelasKuliah } }, data: { kunci_nilai: "IYA" } });
      }

      /** * Hitung ulang SKS lulus dan status semester */
      const IDKrs = [...new Set(payload.map((item) => item.id_krs))];
      if (IDKrs.length > 0) {
         await hitungSKSLulusStatusSemesterRepository(tx, IDKrs);
      }
   });
};

const hitungSKSLulusStatusSemesterRepository = async (prisma: Prisma.TransactionClient, IDKrs: string[]) => {
   const daftarKRS = await prisma.krs.findMany({
      where: { id: { in: IDKrs } },
      select: {
         id: true,
         id_riwayat_pendidikan: true,
         id_periode: true,
         krs_detail: { where: { is_lulus: "LULUS" }, select: { kelas_kuliah: { select: { matakuliah: { select: { sks: true } } } } } },
      },
   });

   /** * Kelompokkan KRS berdasarkan: * - id_riwayat_pendidikan * - id_periode */
   const kelompokKRS = new Map<string, { id_riwayat_pendidikan: string; id_periode: number; sks_lulus: number }>();
   for (const krs of daftarKRS) {
      const key = `${krs.id_riwayat_pendidikan}-${krs.id_periode}`;
      const sksLulus = krs.krs_detail.reduce((total, detail) => total + (Number(detail.kelas_kuliah.matakuliah.sks) || 0), 0);
      const existing = kelompokKRS.get(key);
      if (existing) {
         existing.sks_lulus += sksLulus;
      } else {
         kelompokKRS.set(key, {
            id_riwayat_pendidikan: krs.id_riwayat_pendidikan,
            id_periode: Number(krs.id_periode),
            sks_lulus: sksLulus,
         });
      }
   }

   /** * Update status semester */
   await Promise.all(
      Array.from(kelompokKRS.values()).map((item) =>
         prisma.status_semester.update({
            where: {
               id_riwayat_pendidikan_id_semester: { id_riwayat_pendidikan: item.id_riwayat_pendidikan, id_semester: item.id_periode },
            },
            data: { sks_lulus: item.sks_lulus },
         }),
      ),
   );
};

export const getExistingJobRepository = async (prisma: PrismaClient) => {
   return await prisma.sync_job.findFirst({
      where: {
         type: "pemutihan-nilai",
         status: { in: ["queued", "processing"] },
      },
      orderBy: { created_at: "desc" },
   });
};

export const getDaftarKRSDetailRepository = async (prisma: PrismaClient, IDKelasKuliah: string[]) => {
   return await prisma.krs_detail.findMany({
      where: {
         id_kelas_kuliah: {
            in: IDKelasKuliah,
         },
         OR: [{ nilai_huruf: null }, { nilai_huruf: "" }],
      },
      select: {
         id_krs: true,
         id_kelas_kuliah: true,
      },
   });
};
