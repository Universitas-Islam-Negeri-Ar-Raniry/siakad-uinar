import { PrismaClient } from "../../../../../../generated/prisma/client";
import { kelas_kuliah_jadwalWhereInput } from "../../../../../../generated/prisma/models";
import { DateHelper } from "../../../../common/date";
import { querystring } from "../../../../common/querystring";
import { PresensiMahasiswaPayload } from "../../../../../types/presensi_mahasiswa";

export const hitungPresensiMahasiswaRepository = async (prisma: PrismaClient, IDJadwal: string[]) => {
   const getStatusHadir = await prisma.status_hadir.findFirst({
      where: {
         berlaku_untuk_mahasiswa: "IYA",
         terhitung_hadir: "IYA",
      },
      select: {
         id: true,
      },
   });

   return await prisma.presensi_mahasiswa.groupBy({
      by: ["id_kelas_kuliah_jadwal"],
      where: {
         id_kelas_kuliah_jadwal: { in: IDJadwal },
         id_status_hadir: getStatusHadir?.id,
      },
      _count: {
         _all: true,
      },
   });
};

const getPeriodeAktifRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findFirst({
      where: { status: "AKTIF" },
      select: {
         id_periode: true,
      },
   });
};

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: Omit<querystring, "id_program_studi"> & { id_program_studi?: string | null },
) => {
   const periode = await getPeriodeAktifRepository(prisma);

   const whereOR: kelas_kuliah_jadwalWhereInput[] = [
      {
         kelas_kuliah: {
            nama: {
               contains: filter.search,
               mode: "insensitive",
            },
         },
      },
      {
         kelas_kuliah: {
            matakuliah: {
               kode: {
                  contains: filter.search,
                  mode: "insensitive",
               },
            },
         },
      },
      {
         kelas_kuliah: {
            matakuliah: {
               nama: {
                  contains: filter.search,
                  mode: "insensitive",
               },
            },
         },
      },
      {
         kelas_kuliah_dosen_pengajar: {
            nip_dosen_pengajar: {
               contains: filter.search,
               mode: "insensitive",
            },
         },
      },
      {
         kelas_kuliah_dosen_pengajar: {
            nama_dosen_pengajar: {
               contains: filter.search,
               mode: "insensitive",
            },
         },
      },
      {
         ruang_kuliah: {
            kode: {
               contains: filter.search,
               mode: "insensitive",
            },
         },
      },
      {
         ruang_kuliah: {
            nama: {
               contains: filter.search,
               mode: "insensitive",
            },
         },
      },
   ];

   const where: kelas_kuliah_jadwalWhereInput = {
      id_periode: periode?.id_periode,
      tanggal: filter?.tanggal ? new Date(filter.tanggal) : new Date(DateHelper.today()),
      ...(filter.id_program_studi && {
         kelas_kuliah: {
            id_program_studi: filter.id_program_studi,
         },
      }),
      ...(whereOR && {
         OR: whereOR,
      }),
   };

   const [jadwal, total] = await Promise.all([
      prisma.kelas_kuliah_jadwal.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: {
            id: true,
            id_kelas_kuliah: true,
            jam_mulai: {
               select: {
                  waktu: true,
               },
            },
            jam_selesai: {
               select: {
                  waktu: true,
               },
            },
            jenis_pertemuan: {
               select: {
                  nama: true,
               },
            },
            ruang_kuliah: {
               select: {
                  kode: true,
                  nama: true,
                  keterangan: true,
               },
            },
            kelas_kuliah: {
               select: {
                  nama: true,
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
               },
            },
            kelas_kuliah_dosen_pengajar: {
               select: {
                  nip_dosen_pengajar: true,
                  nama_dosen_pengajar: true,
               },
            },
            sesi: true,
            status_jadwal: true,
         },
      }),
      prisma.kelas_kuliah_jadwal.count({ where }),
   ]);

   return { jadwal, total };
};

export const hitungPesertaKelasRepository = async (prisma: PrismaClient, IDKelasKuliah: string[]) => {
   return await prisma.krs_detail.groupBy({
      by: ["id_kelas_kuliah"],
      where: {
         id_kelas_kuliah: { in: IDKelasKuliah },
      },
      _count: {
         _all: true,
      },
   });
};

export const hitungDosenPengajarRepository = async (prisma: PrismaClient, IDKelasKuliah: string[]) => {
   return await prisma.kelas_kuliah_dosen_pengajar.groupBy({
      by: ["id_kelas_kuliah"],
      where: {
         id_kelas_kuliah: { in: IDKelasKuliah },
      },
      _count: {
         _all: true,
      },
   });
};

export const getOptionsListRepository = async (prisma: PrismaClient) => {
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

export const getDetailRepository = async (prisma: PrismaClient, id_kelas_kuliah_jadwal: string) => {
   return await prisma.kelas_kuliah_jadwal.findUnique({
      where: { id: id_kelas_kuliah_jadwal },
      select: {
         id: true,
         kelas_kuliah: {
            select: {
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
               matakuliah: {
                  select: {
                     kode: true,
                     nama: true,
                     sks: true,
                  },
               },
               tahun_kurikulum: {
                  select: {
                     tahun: true,
                  },
               },
               kapasitas: true,
               nama: true,
               sistem_kuliah: {
                  select: {
                     nama: true,
                  },
               },
               terisi: true,
               lingkup_kelas: {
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
                  select: {
                     nip_dosen_pengajar: true,
                     nama_dosen_pengajar: true,
                  },
               },
               krs_detail: {
                  select: {
                     krs: {
                        select: {
                           id_riwayat_pendidikan: true,
                           riwayat_pendidikan: {
                              select: {
                                 nim: true,
                                 mahasiswa: {
                                    select: {
                                       nama_mahasiswa: true,
                                    },
                                 },
                                 angkatan: true,
                              },
                           },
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
         sesi: true,
         tanggal: true,
         jam_mulai: {
            select: {
               waktu: true,
            },
         },
         jam_selesai: {
            select: {
               waktu: true,
            },
         },
         jenis_pertemuan: {
            select: {
               nama: true,
            },
         },
         ruang_kuliah: {
            select: {
               kode: true,
               nama: true,
               keterangan: true,
            },
         },
         status_jadwal: true,
         rencana_materi: true,
         realisasi_materi: true,
         presensi_mahasiswa: {
            select: {
               id_riwayat_pendidikan: true,
               id_status_hadir: true,
               status_hadir: {
                  select: {
                     kode: true,
                     nama: true,
                  },
               },
               keterangan: true,
            },
         },
      },
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      status_hadir: prisma.status_hadir.findMany({
         orderBy: { kode: "asc" },
         select: {
            id: true,
            kode: true,
            nama: true,
            terhitung_hadir: true,
            berlaku_untuk_dosen: true,
            berlaku_untuk_mahasiswa: true,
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

export const upsertPresensiMahasiswaRepository = async (prisma: PrismaClient, payload: PresensiMahasiswaPayload[]) => {
   return await prisma.$transaction(
      payload.map((item) =>
         prisma.presensi_mahasiswa.upsert({
            where: {
               id_riwayat_pendidikan_id_kelas_kuliah_jadwal: {
                  id_riwayat_pendidikan: item.id_riwayat_pendidikan,
                  id_kelas_kuliah_jadwal: item.id_kelas_kuliah_jadwal,
               },
            },
            create: { ...item, create_at: DateHelper.now(), keterangan: "Presensi dari akademik" },
            update: { ...item, update_at: DateHelper.now(), keterangan: "Presensi dari akademik" },
         }),
      ),
   );
};
