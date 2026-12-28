import { PrismaClient } from "../../../../../../generated/prisma/client";
import { riwayat_pendidikanWhereInput } from "../../../../../../generated/prisma/models";
import { querystring } from "../../../../common/querystring";

const getAllData = async (prisma: PrismaClient, filter: querystring, where: riwayat_pendidikanWhereInput) => {
   const rows = await prisma.riwayat_pendidikan.findMany({
      take: filter.take,
      skip: filter.skip,
      where,
      select: {
         id: true,
         nim: true,
         angkatan: true,
         id_prodi: true,
         id_tahun_kurikulum: true,
         id_kurikulum_prodi: true,
         // join mahasiswa m
         mahasiswa: {
            select: { nama_mahasiswa: true },
         },
         // join program_studi ps + tingkat_pend tp
         program_studi: {
            select: {
               nama: true,
               tingkat_pend: {
                  select: { jenjang: true },
               },
            },
         },
         // left join status_semester ss (semester terakhir per mahasiswa)
         status_semester: {
            take: 1,
            orderBy: { id_semester: "desc" },
            select: {
               ipk_lulus: true,
               sks_lulus: true,
            },
         },
         // left join tugas_akhir ta (count status = SELESAI)
         _count: {
            select: {
               tugas_akhir: {
                  where: { status: "SELESAI" },
               },
            },
         },
         // left join krs k -> krs_detail kd -> kelas_kuliah kk -> matakuliah_kurikulum mk (status = WAJIB)
         krs: {
            select: {
               _count: {
                  select: {
                     krs_detail: {
                        where: {
                           kelas_kuliah: {
                              matakuliah_kurikulum: { status: "WAJIB" },
                           },
                        },
                     },
                  },
               },
            },
         },
      },
   });

   // left join kp, kp2, kp3: jumlah matakuliah_kurikulum per kurikulum_prodi & status,
   // dihitung sekali untuk semua kurikulum yang muncul di halaman ini.
   const idKurikulumProdi = [...new Set(rows.map((row) => row.id_kurikulum_prodi).filter((id): id is string => id !== null))];

   const matkulKurikulum = idKurikulumProdi.length
      ? await prisma.matakuliah_kurikulum.groupBy({
           by: ["id_kurikulum_prodi", "status"],
           where: { id_kurikulum_prodi: { in: idKurikulumProdi } },
           _count: { _all: true },
        })
      : [];

   const kurikulumMap = new Map<string, { wajib: number; pilihan: number; total: number }>();
   for (const item of matkulKurikulum) {
      const current = kurikulumMap.get(item.id_kurikulum_prodi) ?? { wajib: 0, pilihan: 0, total: 0 };
      if (item.status === "WAJIB") current.wajib += item._count._all;
      if (item.status === "PILIHAN") current.pilihan += item._count._all;
      current.total += item._count._all;
      kurikulumMap.set(item.id_kurikulum_prodi, current);
   }

   return Promise.all(
      rows.map(async ({ krs, ...row }) => {
         // krs_detail milik mahasiswa ini
         const milikMahasiswa = { krs: { id_riwayat_pendidikan: row.id } };

         const [matkul_wajib_belum_diambil, matkul_tidak_lulus] = await Promise.all([
            // matakuliah WAJIB di kurikulum mahasiswa yang belum pernah diambil di KRS
            // (diambil lewat kelas kurikulum mana pun tetap dianggap sudah diambil)
            row.id_kurikulum_prodi !== null
               ? prisma.matakuliah_kurikulum.count({
                    where: {
                       id_kurikulum_prodi: row.id_kurikulum_prodi,
                       status: "WAJIB",
                       matakuliah: {
                          kelas_kuliah: {
                             none: { krs_detail: { some: milikMahasiswa } },
                          },
                       },
                    },
                 })
               : 0,
            // matakuliah (distinct) yang pernah TIDAK_LULUS dan belum pernah LULUS (belum diperbaiki)
            prisma.matakuliah.count({
               where: {
                  AND: [
                     {
                        kelas_kuliah: {
                           some: { krs_detail: { some: { ...milikMahasiswa, is_lulus: "TIDAK_LULUS" } } },
                        },
                     },
                     {
                        kelas_kuliah: {
                           none: { krs_detail: { some: { ...milikMahasiswa, is_lulus: "LULUS" } } },
                        },
                     },
                  ],
               },
            }),
         ]);

         return {
            ...row,
            kurikulum_prodi:
               row.id_kurikulum_prodi !== null ? (kurikulumMap.get(row.id_kurikulum_prodi) ?? { wajib: 0, pilihan: 0, total: 0 }) : null,
            matkul_wajib_diambil: krs.reduce((sum, item) => sum + item._count.krs_detail, 0),
            matkul_wajib_belum_diambil,
            matkul_tidak_lulus,
         };
      }),
   );
};

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const whereOR: riwayat_pendidikanWhereInput[] = [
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
   ];

   const where: riwayat_pendidikanWhereInput = {
      ...(whereOR && {
         OR: whereOR,
      }),
   };

   const queries = {
      data: getAllData(prisma, filter, where),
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

export const getFilterRepository = async (prisma: PrismaClient) => {
   const queries = {
      program_studi: prisma.program_studi.findMany({
         orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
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

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: { id },
      select: {
         nim: true,
         mahasiswa: {
            select: {
               nama_mahasiswa: true,
               tempat_lahir: true,
               tanggal_lahir: true,
               nik: true,
            },
         },
         program_studi: {
            select: {
               nama: true,
               skpi_kkni: {
                  select: {
                     pendahuluan: true,
                     pendahuluan_en: true,
                     info_kkni: true,
                     info_kkni_en: true,
                  },
               },
               gelar: true,
               gelar_singkat: true,
               info_skpi: {
                  select: {
                     format_nomor: true,
                     tingkat_pend: {
                        select: {
                           jenjang: true,
                           keterangan: true,
                        },
                     },
                     syarat_penerimaan: true,
                     syarat_penerimaan_en: true,
                     lama_studi: true,
                     jenis_pendidikan: true,
                     jenis_pendidikan_en: true,
                     jenis_pendidikan_lanjut: true,
                     jenis_pendidikan_lanjut_en: true,
                     level_kkni: true,
                     status_profesi: true,
                     bahasa_pengantar: true,
                     bahasa_pengantar_en: true,
                  },
               },
               skpi_kemampuan_kerja: {
                  select: {
                     kemampuan: true,
                     kemampuan_en: true,
                  },
               },
               skpi_sikap: {
                  select: {
                     sikap: true,
                     sikap_en: true,
                  },
               },
               akreditasi_program_studi: {
                  select: {
                     no_sk_akreditasi: true,
                     akreditasi: {
                        select: {
                           nama: true,
                        },
                     },
                  },
               },
               tingkat_pend: {
                  select: {
                     jenjang: true,
                     keterangan: true,
                  },
               },
               skpi_penguasaan: {
                  select: {
                     penguasaan: true,
                     penguasaan_en: true,
                  },
               },
            },
         },
         peserta_yudisium: {
            select: {
               nomor_ijazah_pt: true,
               nomor_ijazah_nasional: true,
               nomor_skpi: true,
               periode_yudisium: {
                  select: {
                     periode: {
                        select: {
                           id_periode: true,
                        },
                     },
                  },
               },
            },
         },
         id_periode_masuk: true,
         kurikulum_prodi: {
            select: {
               skala_nilai_kurikulum: {
                  orderBy: { bobot: "desc" },
                  select: {
                     skala_nilai: {
                        select: {
                           grade: true,
                        },
                     },
                     bobot: true,
                  },
               },
            },
         },
      },
   });
};

export const getDetailPerguruanTinggi = async (prisma: PrismaClient) => {
   return await prisma.perguruan_tinggi.findUnique({
      where: { id: "395e7c45-e1ce-488c-a18c-002b72a84071" },
      include: {
         akreditasi: {
            select: {
               nama: true,
            },
         },
      },
   });
};
