import type { PrismaClient } from "../../../../../generated/prisma/client";
import { diajarOleh } from "../../../helpers/pengajar";
import { selectPertemuan } from "../../../helpers/pertemuan";
import { selectProgramStudi } from "../../../helpers/program-studi";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      nip: string;
      id_periode: number;
   },
) => {
   return await prisma.kelas_kuliah.findMany({
      where: {
         id_periode: filter.id_periode,
         ...diajarOleh(filter.nip),
      },
      orderBy: [{ matakuliah: { nama: "asc" } }, { nama: "asc" }, { id: "asc" }],
      select: {
         id: true,
         nama: true,
         kapasitas: true,
         kunci_nilai: true,
         is_mbkm: true,
         mode_kelas: {
            select: {
               nama: true,
            },
         },
         tahun_kurikulum: {
            select: {
               tahun: true,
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
            select: selectProgramStudi,
         },
         matakuliah_kurikulum: {
            select: {
               semester: true,
               status: true,
            },
         },
         kelas_kuliah_dosen_pengajar: {
            orderBy: {
               id: "asc",
            },
            select: {
               nama_dosen_pengajar: true,
               status: true,
            },
         },
         kelas_kuliah_jadwal: {
            orderBy: {
               sesi: "asc",
            },
            select: selectPertemuan,
         },
      },
   });
};

/** Dihitung terpisah karena `_count` relasi mengelompokkan seluruh tabel krs_detail (jutaan baris) lebih dulu. */
export const getJumlahPesertaRepository = async (prisma: PrismaClient, id_kelas_kuliah: string[]) => {
   return await prisma.krs_detail.groupBy({
      by: ["id_kelas_kuliah"],
      where: {
         id_kelas_kuliah: {
            in: id_kelas_kuliah,
         },
      },
      _count: true,
   });
};

export const getDetailRepository = async (
   prisma: PrismaClient,
   filter: {
      nip: string;
      id: string;
   },
) => {
   return await prisma.kelas_kuliah.findFirst({
      where: {
         id: filter.id,
         ...diajarOleh(filter.nip),
      },
      select: {
         id: true,
         nama: true,
         kapasitas: true,
         jumlah_pertemuan: true,
         tanggal_mulai: true,
         tanggal_selesai: true,
         periode: {
            select: {
               nama: true,
            },
         },
         matakuliah: {
            select: {
               id: true,
               kode: true,
               nama: true,
               sks: true,
            },
         },
         program_studi: {
            select: selectProgramStudi,
         },
         matakuliah_kurikulum: {
            select: {
               semester: true,
            },
         },
         tahun_kurikulum: {
            select: {
               tahun: true,
            },
         },
         sistem_kuliah: {
            select: {
               nama: true,
            },
         },
         mode_kelas: {
            select: {
               nama: true,
            },
         },
         kelas_kuliah_dosen_pengajar: {
            orderBy: {
               id: "asc",
            },
            select: {
               id: true,
               nip_dosen_pengajar: true,
               nama_dosen_pengajar: true,
               status: true,
            },
         },
         kelas_kuliah_jadwal: {
            orderBy: {
               sesi: "asc",
            },
            select: selectPertemuan,
         },
         krs_detail: {
            orderBy: {
               krs: {
                  riwayat_pendidikan: {
                     nim: "asc",
                  },
               },
            },
            select: {
               id: true,
               krs: {
                  select: {
                     status: true,
                     riwayat_pendidikan: {
                        select: {
                           nim: true,
                           id_periode_masuk: true,
                           mahasiswa: {
                              select: {
                                 nama_mahasiswa: true,
                              },
                           },
                           program_studi: {
                              select: selectProgramStudi,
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
