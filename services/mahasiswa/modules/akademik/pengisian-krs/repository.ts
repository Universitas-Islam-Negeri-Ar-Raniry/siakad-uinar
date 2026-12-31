import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";

export class KapasitasKelasPenuhError extends Error {}

export class KrsTidakDapatDiubahError extends Error {}

const selectJadwal = {
   tanggal: true,
   jam_mulai: { select: { waktu: true } },
   jam_selesai: { select: { waktu: true } },
} as const;

export const getRiwayatPendidikanRepository = async (prisma: PrismaClient, nim: string) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: {
         nim,
      },
      select: {
         id: true,
         id_prodi: true,
         id_tahun_kurikulum: true,
         id_sistem_kuliah: true,
      },
   });
};

export const getPeriodeAktifRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      orderBy: {
         id_periode: "desc",
      },
      select: {
         id_periode: true,
         nama: true,
      },
   });
};

export const getStatusSemesterRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string, id_periode: number) => {
   return await prisma.status_semester.findUnique({
      where: {
         id_riwayat_pendidikan_id_semester: {
            id_riwayat_pendidikan,
            id_semester: id_periode,
         },
      },
      select: {
         semester: true,
         sks_semester: true,
         id_status_mahasiswa: true,
         status_mahasiswa: {
            select: {
               nama: true,
            },
         },
      },
   });
};

export const getKrsRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string, id_periode: number) => {
   return await prisma.krs.findUnique({
      where: {
         id_riwayat_pendidikan_id_periode: {
            id_riwayat_pendidikan,
            id_periode,
         },
      },
      select: {
         id: true,
         status: true,
         catatan: true,
         krs_detail: {
            orderBy: {
               kelas_kuliah: {
                  matakuliah: {
                     nama: "asc",
                  },
               },
            },
            select: {
               id: true,
               status: true,
               kelas_kuliah: {
                  select: {
                     id: true,
                     nama: true,
                     matakuliah: {
                        select: {
                           id: true,
                           kode: true,
                           nama: true,
                           sks: true,
                        },
                     },
                     matakuliah_kurikulum: {
                        select: {
                           semester: true,
                        },
                     },
                     kelas_kuliah_jadwal: {
                        orderBy: { sesi: "asc" },
                        select: {
                           ...selectJadwal,
                           ruang_kuliah: {
                              select: {
                                 kode: true,
                                 nama: true,
                              },
                           },
                        },
                     },
                  },
               },
            },
         },
      },
   });
};

export const getDaftarKelasRepository = async (
   prisma: PrismaClient,
   filter: {
      id_program_studi: string;
      id_tahun_kurikulum: string;
      id_sistem_kuliah: string | null;
      id_periode: number;
      genap_ganjil: "genap" | "ganjil" | "";
   },
) => {
   return await prisma.sebaran_kelas.findMany({
      where: {
         id_program_studi: filter.id_program_studi,
         kelas_kuliah: {
            id_periode: filter.id_periode,
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            ...(filter.id_sistem_kuliah !== null && { id_sistem_kuliah: filter.id_sistem_kuliah }),
            ...(filter.genap_ganjil && { matakuliah_kurikulum: { genap_ganjil: filter.genap_ganjil } }),
         },
      },
      orderBy: [
         { kelas_kuliah: { matakuliah_kurikulum: { semester: "asc" } } },
         { kelas_kuliah: { matakuliah: { nama: "asc" } } },
         { kelas_kuliah: { nama: "asc" } },
      ],
      select: {
         kelas_kuliah: {
            select: {
               id: true,
               nama: true,
               kapasitas: true,
               terisi: true,
               matakuliah: {
                  select: {
                     id: true,
                     kode: true,
                     nama: true,
                     sks: true,
                  },
               },
               matakuliah_kurikulum: {
                  select: {
                     semester: true,
                     status: true,
                  },
               },
               kelas_kuliah_jadwal: {
                  take: 1,
                  orderBy: { sesi: "asc" },
                  select: {
                     ...selectJadwal,
                     ruang_kuliah: {
                        select: {
                           kode: true,
                           nama: true,
                        },
                     },
                  },
               },
               kelas_kuliah_dosen_pengajar: {
                  orderBy: { id: "asc" },
                  select: {
                     nama_dosen_pengajar: true,
                  },
               },
            },
         },
      },
   });
};

/** Mata kuliah yang sudah ada di KRS mahasiswa pada periode tertentu (query ringan untuk daftar kelas). */
export const getMatakuliahTerambilRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string, id_periode: number) => {
   return await prisma.krs_detail.findMany({
      where: {
         krs: {
            id_riwayat_pendidikan,
            id_periode,
         },
      },
      select: {
         kelas_kuliah: {
            select: {
               id_matakuliah: true,
            },
         },
      },
   });
};

export const getKelasKuliahRepository = async (prisma: PrismaClient, id_kelas_kuliah: string[]) => {
   return await prisma.kelas_kuliah.findMany({
      where: {
         id: {
            in: id_kelas_kuliah,
         },
      },
      select: {
         id: true,
         kapasitas: true,
         terisi: true,
         id_periode: true,
         id_tahun_kurikulum: true,
         id_sistem_kuliah: true,
         matakuliah: {
            select: {
               id: true,
               nama: true,
               sks: true,
            },
         },
         kelas_kuliah_jadwal: {
            orderBy: { sesi: "asc" },
            select: selectJadwal,
         },
         sebaran_kelas: {
            select: {
               id_program_studi: true,
            },
         },
      },
   });
};

export const getKrsDetailMilikMahasiswaRepository = async (prisma: PrismaClient, id_krs_detail: string, id_riwayat_pendidikan: string) => {
   return await prisma.krs_detail.findFirst({
      where: {
         id: id_krs_detail,
         krs: {
            id_riwayat_pendidikan,
         },
      },
      select: {
         id: true,
         id_kelas_kuliah: true,
         krs: {
            select: {
               id: true,
               id_periode: true,
               status: true,
            },
         },
      },
   });
};

/**
 * Menambah kelas ke KRS dalam satu transaksi.
 * Kapasitas dinaikkan secara atomik (hanya jika masih tersedia) agar aman dari race condition.
 */
export const tambahKelasRepository = async (
   prisma: PrismaClient,
   payload: {
      id_riwayat_pendidikan: string;
      id_periode: number;
      id_kelas_kuliah: string[];
      username: string;
   },
) => {
   return await prisma.$transaction(async (tx) => {
      // Dikunci dengan urutan ID yang sama di semua transaksi agar tidak terjadi deadlock
      // (mis. mahasiswa A memilih [5, 9] dan B memilih [9, 5] secara bersamaan).
      // Raw SQL: `terisi` bisa NULL, sedangkan increment Prisma membiarkan NULL tetap NULL. Satu UPDATE membuat
      // pengecekan kapasitas dan penambahannya atomik. ID dikirim sebagai parameter.
      for (const id of [...payload.id_kelas_kuliah].sort()) {
         const updated = await tx.$executeRaw`
            UPDATE "kelas_kuliah"
            SET "terisi" = COALESCE("terisi", 0) + 1
            WHERE "id" = ${id}::uuid
              AND COALESCE("terisi", 0) < "kapasitas"
         `;

         if (updated !== 1) {
            throw new KapasitasKelasPenuhError();
         }
      }

      const krs = await tx.krs.upsert({
         where: {
            id_riwayat_pendidikan_id_periode: {
               id_riwayat_pendidikan: payload.id_riwayat_pendidikan,
               id_periode: payload.id_periode,
            },
         },
         create: {
            id_riwayat_pendidikan: payload.id_riwayat_pendidikan,
            id_periode: payload.id_periode,
            status: "DRAFT",
            user_modified: payload.username,
            create_at: DateHelper.now(),
         },
         update: {
            user_modified: payload.username,
            update_at: DateHelper.now(),
         },
         select: {
            id: true,
            status: true,
         },
      });

      // Cegah race dengan pengajuan KRS yang terjadi bersamaan.
      if (krs.status !== "DRAFT") {
         throw new KrsTidakDapatDiubahError();
      }

      await tx.krs_detail.createMany({
         data: payload.id_kelas_kuliah.map((id_kelas_kuliah) => ({
            id_krs: krs.id,
            id_kelas_kuliah,
            status: "DRAFT" as const,
            user_modified: payload.username,
            create_at: DateHelper.now(),
         })),
      });
   });
};

/** Menghapus kelas dari KRS dan mengembalikan satu kursi ke kapasitas kelas. */
export const hapusKelasRepository = async (prisma: PrismaClient, payload: { id_krs_detail: string; id_kelas_kuliah: string }) => {
   return await prisma.$transaction(async (tx) => {
      await tx.krs_detail.delete({
         where: {
            id: payload.id_krs_detail,
         },
      });

      // Raw SQL: decrement Prisma tidak bisa menahan nilai di batas 0 (GREATEST) maupun memperlakukan NULL sebagai 0.
      await tx.$executeRaw`
         UPDATE "kelas_kuliah"
         SET "terisi" = GREATEST(COALESCE("terisi", 0) - 1, 0)
         WHERE "id" = ${payload.id_kelas_kuliah}
      `;
   });
};

/** Mengajukan KRS. Hanya berhasil jika status masih DRAFT; mengembalikan jumlah KRS yang berubah. */
export const ajukanKrsRepository = async (prisma: PrismaClient, payload: { id_krs: string; username: string }) => {
   return await prisma.$transaction(async (tx) => {
      const { count } = await tx.krs.updateMany({
         where: {
            id: payload.id_krs,
            status: "DRAFT",
         },
         data: {
            status: "PENGAJUAN",
            user_modified: payload.username,
            update_at: DateHelper.now(),
         },
      });

      if (count === 0) {
         return 0;
      }

      await tx.krs_detail.updateMany({
         where: {
            id_krs: payload.id_krs,
         },
         data: {
            status: "PENGAJUAN",
            user_modified: payload.username,
            update_at: DateHelper.now(),
         },
      });

      return count;
   });
};
