import type { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { diajarOleh } from "../../../helpers/pengajar";
import { selectProgramStudi } from "../../../helpers/program-studi";

type FilterDaftar = {
   nip: string;
   id_periode: number;
   search?: string;
   tahun_kurikulum?: number;
   id_program_studi?: string;
   id_kelompok_matakuliah?: string;
};

const whereDaftar = (filter: FilterDaftar) =>
   ({
      kelas_kuliah: {
         some: {
            id_periode: filter.id_periode,
            ...diajarOleh(filter.nip),
         },
      },
      // Tahun yang sama dapat tersimpan lebih dari sekali, jadi disaring per tahun dan bukan per id.
      ...(filter.tahun_kurikulum && { tahun_kurikulum: { tahun: filter.tahun_kurikulum } }),
      ...(filter.id_program_studi && { id_program_studi: filter.id_program_studi }),
      ...(filter.id_kelompok_matakuliah && { id_kelompok_matakuliah: filter.id_kelompok_matakuliah }),
      ...(filter.search && {
         OR: [{ kode: { contains: filter.search, mode: "insensitive" } }, { nama: { contains: filter.search, mode: "insensitive" } }],
      }),
   }) satisfies Prisma.matakuliahWhereInput;

/** Pilihan filter dari mata kuliah yang pernah diajar. Kelompok memakai seluruh referensi karena jarang diisi. */
export const getFilterRepository = async (prisma: PrismaClient, nip: string) => {
   const where = {
      matakuliah: {
         some: {
            kelas_kuliah: {
               some: diajarOleh(nip),
            },
         },
      },
   };

   const [tahunKurikulum, programStudi, kelompok] = await Promise.all([
      prisma.tahun_kurikulum.findMany({
         where,
         distinct: ["tahun"],
         orderBy: {
            tahun: "desc",
         },
         select: {
            tahun: true,
         },
      }),
      prisma.program_studi.findMany({
         where,
         orderBy: {
            nama: "asc",
         },
         select: {
            id: true,
            ...selectProgramStudi,
         },
      }),
      prisma.kelompok_matakuliah.findMany({
         orderBy: {
            id: "asc",
         },
         select: {
            id: true,
            nama: true,
         },
      }),
   ]);

   return { tahunKurikulum, programStudi, kelompok };
};

export const countAllRepository = async (prisma: PrismaClient, filter: FilterDaftar) =>
   await prisma.matakuliah.count({
      where: whereDaftar(filter),
   });

export const getAllRepository = async (prisma: PrismaClient, filter: FilterDaftar & { skip: number; take: number }) => {
   return await prisma.matakuliah.findMany({
      where: whereDaftar(filter),
      orderBy: [{ nama: "asc" }, { kode: "asc" }],
      skip: filter.skip,
      take: filter.take,
      select: {
         id: true,
         kode: true,
         nama: true,
         sks: true,
         id_tahun_kurikulum: true,
         program_studi: {
            select: selectProgramStudi,
         },
         tahun_kurikulum: {
            select: {
               tahun: true,
            },
         },
         mapping_jenis_matakuliah: {
            select: {
               nama: true,
            },
         },
         // Status pengisian cukup diketahui per kurikulum, jadi isinya tidak ikut diambil.
         matakuliah_rps: {
            where: {
               id_periode: filter.id_periode,
            },
            select: {
               id_tahun_kurikulum: true,
            },
         },
         pemetaan_cpl_mk: {
            where: {
               is_digunakan: "IYA",
            },
            distinct: ["id_tahun_kurikulum"],
            select: {
               id_tahun_kurikulum: true,
            },
         },
         pemetaan_cpmk: {
            distinct: ["id_tahun_kurikulum"],
            select: {
               id_tahun_kurikulum: true,
            },
         },
      },
   });
};

export const getDetailRepository = async (
   prisma: PrismaClient,
   filter: {
      nip: string;
      id: string;
   },
) => {
   const kelasDiajar = diajarOleh(filter.nip);

   return await prisma.matakuliah.findFirst({
      where: {
         id: filter.id,
         kelas_kuliah: {
            some: kelasDiajar,
         },
      },
      select: {
         id: true,
         kode: true,
         nama: true,
         nama_en: true,
         sks: true,
         sks_tatap_muka: true,
         sks_praktek: true,
         sks_praktek_lapangan: true,
         sks_simulasi: true,
         merupakan_mku: true,
         ada_sap: true,
         ada_silabus: true,
         ada_bahan_ajar: true,
         ada_diktat: true,
         id_tahun_kurikulum: true,
         id_program_studi: true,
         kelompok_matakuliah: {
            select: {
               nama: true,
            },
         },
         mapping_jenis_matakuliah: {
            select: {
               nama: true,
            },
         },
         program_studi: {
            select: selectProgramStudi,
         },
         tahun_kurikulum: {
            select: {
               tahun: true,
            },
         },
         koordinator_matakuliah: {
            select: {
               koordinator: true,
               nama_koordinator: true,
            },
         },
         pengembang_rps: {
            orderBy: {
               nama_pengembang: "asc",
            },
            select: {
               pengembang: true,
               nama_pengembang: true,
            },
         },
         kelas_kuliah: {
            where: kelasDiajar,
            distinct: ["id_periode"],
            orderBy: {
               id_periode: "desc",
            },
            select: {
               periode: {
                  select: {
                     id_periode: true,
                     nama: true,
                  },
               },
            },
         },
      },
   });
};

/** Pengajar, isian kurikulum, dan RPS satu mata kuliah. Isiannya dengan penyaringan yang sama seperti di aplikasi akademik. */
export const getIsianRepository = async (
   prisma: PrismaClient,
   filter: {
      id_matakuliah: string;
      id_tahun_kurikulum: string;
      id_program_studi: string;
      id_periode: number;
   },
) => {
   const { id_matakuliah, id_tahun_kurikulum, id_program_studi, id_periode } = filter;

   const [pengajar, cpl, cpmk, rps, rencanaPembelajaran, rencanaEvaluasi] = await Promise.all([
      prisma.kelas_kuliah_dosen_pengajar.findMany({
         where: {
            kelas_kuliah: {
               id_matakuliah,
               id_periode,
            },
         },
         // Satu dosen bisa mengajar beberapa kelas.
         distinct: ["nip_dosen_pengajar", "nama_dosen_pengajar"],
         orderBy: {
            nama_dosen_pengajar: "asc",
         },
         select: {
            nip_dosen_pengajar: true,
            nama_dosen_pengajar: true,
         },
      }),
      prisma.pemetaan_cpl_mk.findMany({
         where: {
            id_matakuliah,
            id_tahun_kurikulum,
            is_digunakan: "IYA",
         },
         orderBy: {
            manajemen_cpl: {
               kode: "asc",
            },
         },
         select: {
            manajemen_cpl: {
               select: {
                  id: true,
                  kode: true,
                  deskripsi: true,
                  deskripsi_en: true,
               },
            },
         },
      }),
      prisma.pemetaan_cpmk.findMany({
         where: {
            id_matakuliah,
            id_tahun_kurikulum,
            id_program_studi,
         },
         orderBy: {
            kode: "asc",
         },
         select: {
            id: true,
            kode: true,
            deskripsi: true,
            deskripsi_en: true,
         },
      }),
      prisma.matakuliah_rps.findUnique({
         where: {
            id_tahun_kurikulum_id_matakuliah_id_periode: {
               id_tahun_kurikulum,
               id_matakuliah,
               id_periode,
            },
         },
         select: {
            tanggal_penyusunan: true,
            deskripsi: true,
            deskripsi_en: true,
            tujuan: true,
            materi: true,
            pustaka_utama: true,
            pustaka_pendukung: true,
            media_perangkat_lunak: true,
            media_perangkat_keras: true,
         },
      }),
      prisma.rencana_pembelajaran.findMany({
         where: {
            id_matakuliah,
            id_tahun_kurikulum,
            id_program_studi,
            id_periode,
         },
         orderBy: {
            sesi: "asc",
         },
         select: {
            id: true,
            sesi: true,
            materi: true,
            materi_en: true,
            indikator_penilaian: true,
            kriteria_penilaian: true,
            metode_pembelajaran_luring: true,
            metode_pembelajaran_daring: true,
            jenis_pertemuan: {
               select: {
                  nama: true,
               },
            },
            mapping_cpmk_pembelajaran: {
               orderBy: {
                  pemetaan_cpmk: {
                     kode: "asc",
                  },
               },
               select: {
                  pemetaan_cpmk: {
                     select: {
                        id: true,
                        kode: true,
                        deskripsi: true,
                     },
                  },
               },
            },
         },
      }),
      prisma.rencana_evaluasi.findMany({
         where: {
            id_matakuliah,
            id_tahun_kurikulum,
            id_program_studi,
            id_periode,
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
                  metode_evaluasi: {
                     select: {
                        nama: true,
                        jenis_evaluasi: {
                           select: {
                              nama: true,
                           },
                        },
                     },
                  },
               },
            },
            syarat_lulus_evaluasi: {
               select: {
                  nama: true,
               },
            },
         },
      }),
   ]);

   return { pengajar, cpl, cpmk, rps, rencanaPembelajaran, rencanaEvaluasi };
};
