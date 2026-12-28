import { PrismaClient } from "../../../../../../generated/prisma/client";
import { riwayat_pendidikanWhereInput } from "../../../../../../generated/prisma/models";
import { DateHelper } from "../../../../common/date";
import { LulusDoPayload } from "../../../../../types/lulus_do";
import { MatakuliahKonversiPayload } from "../../../../../types/matakuliah_konversi";
import { RiwayatPendidikanPayload } from "../../../../../types/riwayat_pendidikan";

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

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search: string;
   },
) => {
   const periode = await getPeriodeAktifRepository(prisma);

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
      id_jenis_pendaftaran: {
         not: 1,
      },
      id_periode_masuk: Number(periode?.id_periode),
      ...(filter.search && {
         OR: whereOR,
      }),
   };

   const [data, total] = await Promise.all([
      prisma.riwayat_pendidikan.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: {
            id: true,
            nim: true,
            mahasiswa: {
               select: {
                  nama_mahasiswa: true,
               },
            },
            periode: {
               select: {
                  nama: true,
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
            jenis_pendaftaran: {
               select: {
                  nama: true,
               },
            },
            all_pt: {
               select: {
                  nama: true,
               },
            },
            all_prodi: {
               select: {
                  nama_program_studi: true,
                  nama_jenjang_pendidikan: true,
               },
            },
            sks_diakui: true,
         },
      }),

      prisma.riwayat_pendidikan.count({
         where,
      }),
   ]);

   return {
      data,
      total,
   };
};

export const getOptionsFormsRepository = async (prisma: PrismaClient) => {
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
            id_jenjang_pend: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
         },
      }),
      periode: prisma.periode.findFirst({
         where: {
            status: "AKTIF",
         },
         select: {
            id_periode: true,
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

export const cariMahasiswaRepository = async (prisma: PrismaClient, keyword: string) => {
   return await prisma.riwayat_pendidikan.findMany({
      take: 10,
      where: {
         OR: [
            {
               nim: {
                  contains: keyword,
                  mode: "insensitive",
               },
            },
            {
               mahasiswa: {
                  nama_mahasiswa: {
                     contains: keyword,
                     mode: "insensitive",
                  },
               },
            },
         ],
      },
      select: {
         id: true,
         nim: true,
         mahasiswa: {
            select: {
               nama_mahasiswa: true,
            },
         },
         program_studi: {
            select: {
               nama: true,
               id_jenjang_pend: true,
               tingkat_pend: {
                  select: {
                     jenjang: true,
                  },
               },
            },
         },
      },
   });
};

export const prepareDataTransferRepository = async (
   prisma: PrismaClient,
   filter: {
      id_riwayat_pendidikan: string;
      nim_baru: number;
      id_prodi_tujuan: string;
      tahun_kurikulum: number;
   },
) => {
   const [riwayatPendidikan, dataIPK, tahunKurikulum, duplicateNIM] = await Promise.all([
      prisma.riwayat_pendidikan.findUnique({
         where: { id: filter.id_riwayat_pendidikan },
         select: {
            id: true,
            id_mahasiswa: true,
            program_studi: {
               select: {
                  id_prodi_feeder: true,
               },
            },
         },
      }),
      prisma.krs_detail.findMany({
         where: {
            transkrip: "IYA",
            krs: {
               id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
            },
         },
         select: {
            nilai_bobot: true,
            kelas_kuliah: {
               select: {
                  matakuliah: {
                     select: {
                        sks: true,
                     },
                  },
               },
            },
         },
      }),
      prisma.tahun_kurikulum.findFirst({
         where: {
            tahun: filter.tahun_kurikulum,
         },
         select: {
            id: true,
         },
      }),
      prisma.riwayat_pendidikan.count({
         where: {
            nim: String(filter.nim_baru),
         },
      }),
   ]);

   const totalNilaiBobot = dataIPK.reduce((total, detail) => total + Number(detail.nilai_bobot ?? 0), 0);
   const totalSks = dataIPK.reduce((total, detail) => total + Number(detail.kelas_kuliah.matakuliah.sks ?? 0), 0);
   const ipk = totalSks > 0 ? totalNilaiBobot / totalSks : 0;

   return { riwayatPendidikan, ipk, tahunKurikulum, duplicateNIM };
};

export const submitTransferMahasiswaRepository = async (
   prisma: PrismaClient,
   payloadLulusDO: LulusDoPayload,
   payloadRiwayatPendidikan: RiwayatPendidikanPayload,
) => {
   return await prisma.$transaction(async (tx) => {
      await tx.riwayat_pendidikan.update({
         where: {
            id: payloadLulusDO.id_riwayat_pendidikan,
         },
         data: {
            id_jenis_keluar: "2",
            user_modified: payloadLulusDO.user_modified,
            update_at: DateHelper.now(),
         },
      });

      await tx.lulus_do.create({
         data: { ...payloadLulusDO, create_at: DateHelper.now() },
      });

      await tx.riwayat_pendidikan.create({
         data: { ...payloadRiwayatPendidikan, create_at: DateHelper.now() },
      });
   });
};

export const getDetailTransferMahasiswaRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: {
         id,
         id_jenis_pendaftaran: { not: 1 },
      },
      select: {
         id: true,
         nim: true,
         mahasiswa: {
            select: {
               nama_mahasiswa: true,
            },
         },
         periode: {
            select: {
               nama: true,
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
         tahun_kurikulum: {
            select: {
               tahun: true,
            },
         },
         jenis_pendaftaran: {
            select: {
               nama: true,
            },
         },
         sks_diakui: true,
         id_tahun_kurikulum: true,
         id_prodi: true,
      },
   });
};

export const getDaftarNilaiKonversiRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   return await prisma.matakuliah_konversi.findMany({
      where: {
         id_riwayat_pendidikan,
      },
      select: {
         id: true,
         kode_mk_asal: true,
         nama_mk_asal: true,
         sks_mk_asal: true,
         nilai_huruf_asal: true,
         id_matakuliah_kurikulum: true,
         matakuliah_kurikulum: {
            select: {
               matakuliah: {
                  select: {
                     kode: true,
                     nama: true,
                     sks: true,
                  },
               },
            },
         },
         nilai_huruf: true,
         transkrip: true,
      },
   });
};

export const getOptionsDetailTransferMahasiswaRepository = async (
   prisma: PrismaClient,
   filter: {
      id_program_studi: string;
      id_tahun_kurikulum: string;
   },
) => {
   const [skala_nilai_kurikulum, matakuliah_kurikulum] = await Promise.all([
      prisma.skala_nilai_kurikulum.findMany({
         where: {
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            kurikulum_prodi: {
               id_program_studi: filter.id_program_studi,
            },
         },
         select: {
            id_skala_nilai: true,
            nilai_atas: true,
            bobot: true,
            nilai_bawah: true,
            skala_nilai: {
               select: {
                  grade: true,
               },
            },
         },
      }),
      prisma.matakuliah_kurikulum.findMany({
         where: {
            id_program_studi: filter.id_program_studi,
            kurikulum_prodi: {
               id_tahun_kurikulum: filter.id_tahun_kurikulum,
            },
         },
         select: {
            id: true,
            matakuliah: {
               select: {
                  kode: true,
                  nama: true,
                  sks: true,
               },
            },
         },
      }),
   ]);

   return { skala_nilai_kurikulum, matakuliah_kurikulum };
};

export const hitungSKSDiakuiRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string, sks_diakui: number) => {
   return await prisma.riwayat_pendidikan.update({
      where: { id: id_riwayat_pendidikan },
      data: {
         sks_diakui,
         update_at: DateHelper.now(),
      },
   });
};

export const submitMatakuliahKonversiRepository = async (prisma: PrismaClient, payload: MatakuliahKonversiPayload[]) => {
   return prisma.$transaction(async (tx) => {
      for (const item of payload) {
         await tx.matakuliah_konversi.upsert({
            where: {
               id_riwayat_pendidikan_id_matakuliah_kurikulum: {
                  id_riwayat_pendidikan: String(item.id_riwayat_pendidikan),
                  id_matakuliah_kurikulum: String(item.id_matakuliah_kurikulum),
               },
            },
            create: {
               ...item,
               create_at: DateHelper.now(),
            },
            update: {
               ...item,
               update_at: DateHelper.now(),
            },
         });
      }
   });
};

export const deleteMatakuliahKonversiRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.matakuliah_konversi.delete({
      where: { id },
   });
};

export const hitungUlangSKSDiakuiSetelahDeleteRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   const data = await prisma.matakuliah_konversi.findMany({
      where: { id_riwayat_pendidikan },
      select: {
         matakuliah_kurikulum: {
            select: {
               matakuliah: {
                  select: {
                     sks: true,
                  },
               },
            },
         },
      },
   });

   const totalSks = data.reduce((total, item) => total + Number(item.matakuliah_kurikulum.matakuliah.sks), 0);

   return await hitungSKSDiakuiRepository(prisma, id_riwayat_pendidikan, totalSks);
};
