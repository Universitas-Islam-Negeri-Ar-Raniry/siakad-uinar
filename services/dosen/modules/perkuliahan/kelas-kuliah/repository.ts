import type { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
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
         id_matakuliah: true,
         id_tahun_kurikulum: true,
         id_periode: true,
         nama: true,
         kapasitas: true,
         kunci_nilai: true,
         jumlah_pertemuan: true,
         is_mbkm: true,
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
            select: {
               ...selectProgramStudi,
               id_jenjang_pend: true,
            },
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
         lingkup_kelas: {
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
               metode_pembelajaran: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
         kelas_kuliah_jadwal: {
            orderBy: {
               sesi: "asc",
            },
            select: {
               ...selectPertemuan,
               jenis_pertemuan: {
                  select: {
                     ...selectPertemuan.jenis_pertemuan.select,
                     masuk_persentase_presensi: true,
                  },
               },
               id_kelas_kuliah_dosen_pengajar: true,
               rencana_materi: true,
               realisasi_materi: true,
               presensi_mahasiswa: {
                  select: {
                     id_riwayat_pendidikan: true,
                     status_hadir: {
                        select: {
                           nama: true,
                           terhitung_hadir: true,
                        },
                     },
                  },
               },
            },
         },
         kontrak_kuliah: {
            select: {
               isi_kontrak: true,
               dokumen: true,
            },
         },
         sebaran_kelas: {
            orderBy: [{ program_studi: { fakultas: { nama: "asc" } } }, { program_studi: { nama: "asc" } }],
            select: {
               program_studi: {
                  select: {
                     ...selectProgramStudi,
                     fakultas: {
                        select: {
                           nama: true,
                        },
                     },
                  },
               },
            },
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
               nilai_detail: true,
               nilai_angka: true,
               nilai_huruf: true,
               is_lulus: true,
               krs: {
                  select: {
                     status: true,
                     riwayat_pendidikan: {
                        select: {
                           id: true,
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

/** Filternya sama dengan pengisian nilai di aplikasi akademik, supaya cocok dengan rincian nilai yang tersimpan. */
export const getKomposisiNilaiRepository = async (
   prisma: PrismaClient,
   kelas: {
      id_matakuliah: string;
      id_tahun_kurikulum: string;
      id_periode: Prisma.Decimal;
   },
) => {
   return await prisma.rencana_evaluasi.findMany({
      where: {
         id_matakuliah: kelas.id_matakuliah,
         id_tahun_kurikulum: kelas.id_tahun_kurikulum,
         id_periode: kelas.id_periode,
      },
      orderBy: {
         unsur_nilai: {
            nama: "asc",
         },
      },
      select: {
         id: true,
         bobot: true,
         unsur_nilai: {
            select: {
               nama: true,
            },
         },
      },
   });
};

/** Pertanyaan dan pilihan jawaban EDOM berlaku per periode dan jenjang, bukan per kelas. */
export const getKuesionerRepository = async (
   prisma: PrismaClient,
   filter: {
      id_periode: Prisma.Decimal;
      id_tingkat_pend: string;
   },
) => {
   const [pertanyaan, pilihan] = await Promise.all([
      prisma.pertanyaan_kuesioner.findMany({
         where: filter,
         orderBy: [{ id_kategori_edom: "asc" }, { pertanyaan: "asc" }],
         select: {
            id: true,
            pertanyaan: true,
            kategori_edom: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      prisma.pilihan_jawaban_kuesioner.findMany({
         where: filter,
         orderBy: {
            nilai: "asc",
         },
         select: {
            id: true,
            jawaban: true,
            nilai: true,
         },
      }),
   ]);

   return { pertanyaan, pilihan };
};

export const getRpsRepository = async (
   prisma: PrismaClient,
   { id_tahun_kurikulum, id_matakuliah, id_periode }: { id_tahun_kurikulum: string; id_matakuliah: string; id_periode: Prisma.Decimal },
) => {
   return await prisma.matakuliah_rps.findUnique({
      where: {
         id_tahun_kurikulum_id_matakuliah_id_periode: {
            id_tahun_kurikulum,
            id_matakuliah,
            id_periode,
         },
      },
      select: {
         tujuan: true,
         materi: true,
         dokumen: true,
      },
   });
};
