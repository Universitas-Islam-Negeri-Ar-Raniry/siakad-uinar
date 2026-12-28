import { PrismaClient } from "../../../../../generated/prisma/client";
import { FilterParams, FilterParamsPeserta, RincianKegiatanService } from "./schema";
import { Prisma } from "../../../../../generated/prisma/client";
import { KegiatanPendukungPayload } from "../../../../types/kegiatan_pendukung";
import { DateHelper } from "../../../common/date";
import { SebaranKegiatanPendukungPayload } from "../../../../types/sebaran_kegiatan_pendukung";
import { PesertaKegiatanPendukungPayload } from "../../../../types/peserta_kegiatan_pendukung";
import { PembimbingKegiatanPendukungPayload } from "../../../../types/pembimbing_kegiatan_pendukung";
import { rincian_kegiatan_pendukungWhereInput } from "../../../../../generated/prisma/models";
import { RincianKegiatanPendukungPayload } from "../../../../types/rincian_kegiatan_pendukung";

export const getAllRepository = async (prisma: PrismaClient, filter: FilterParams) => {
   const searchOR: Prisma.kegiatan_pendukungWhereInput[] = [
      {
         nama: {
            contains: filter.search,
            mode: "insensitive",
         },
      },
      {
         nama_en: {
            contains: filter.search,
            mode: "insensitive",
         },
      },
   ];

   const where: Prisma.kegiatan_pendukungWhereInput = {
      ...(filter.id_jenis_kegiatan_pendukung && {
         id_jenis_kegiatan_pendukung: filter.id_jenis_kegiatan_pendukung,
      }),
      ...(filter.id_periode && {
         id_periode: filter.id_periode,
      }),
      ...(filter.search && { OR: searchOR }),
   };

   const queries = {
      data: prisma.kegiatan_pendukung.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: {
            id: true,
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
            periode: {
               select: {
                  nama: true,
               },
            },
            jenis_kegiatan_pendukung: {
               select: {
                  nama: true,
               },
            },
            nama: true,
            kelompok: true,
            instansi: {
               select: {
                  nama: true,
               },
            },
            tanggal_mulai: true,
            tanggal_selesai: true,
         },
      }),
      total: prisma.kegiatan_pendukung.count({ where }),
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
      periode: prisma.periode
         .findMany({
            orderBy: { id_periode: "desc" },
            select: {
               id_periode: true,
               nama: true,
            },
         })
         .then((items) => items.filter((e) => !String(e.id_periode).endsWith("3"))),
      jenis_kegiatan_pendukung: prisma.jenis_kegiatan_pendukung.findMany({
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

export const getOptionsFormsRepository = async (prisma: PrismaClient) => {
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
      periode: prisma.periode
         .findMany({
            orderBy: { id_periode: "desc" },
            select: {
               id_periode: true,
               nama: true,
            },
         })
         .then((items) => items.filter((e) => !String(e.id_periode).endsWith("3"))),
      jenis_kegiatan_pendukung: prisma.jenis_kegiatan_pendukung.findMany({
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

export const cariInstansiRepository = async (prisma: PrismaClient, keyword: string) => {
   return await prisma.instansi.findMany({
      take: 25,
      orderBy: {
         nama: "asc",
      },
      where: {
         ...(keyword && {
            nama: {
               contains: keyword,
               mode: "insensitive",
            },
         }),
      },
      select: {
         id: true,
         nama: true,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: KegiatanPendukungPayload) => {
   return await prisma.kegiatan_pendukung.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_kegiatan_pendukung: string, payload: KegiatanPendukungPayload) => {
   return await prisma.kegiatan_pendukung.update({
      where: { id: id_kegiatan_pendukung },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_kegiatan_pendukung: string) => {
   return await prisma.kegiatan_pendukung.delete({
      where: { id: id_kegiatan_pendukung },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_kegiatan_pendukung: string) => {
   return await prisma.kegiatan_pendukung.findUnique({
      where: { id: id_kegiatan_pendukung },
      select: {
         id: true,
         id_program_studi: true,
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
         id_periode: true,
         periode: {
            select: {
               nama: true,
            },
         },
         id_jenis_kegiatan_pendukung: true,
         jenis_kegiatan_pendukung: {
            select: {
               nama: true,
            },
         },
         nama: true,
         nama_en: true,
         kelompok: true,
         id_instansi: true,
         instansi: {
            select: {
               nama: true,
               alamat: true,
            },
         },
         tanggal_mulai: true,
         tanggal_selesai: true,
         nomor_sk: true,
         tanggal_sk: true,
      },
   });
};

export const getOptionsSebaranProdiRepository = async (prisma: PrismaClient) => {
   return await prisma.program_studi.findMany({
      orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
      select: {
         id: true,
         nama: true,
         id_fakultas: true,
         tingkat_pend: {
            select: {
               jenjang: true,
            },
         },
         fakultas: {
            select: {
               nama: true,
            },
         },
      },
   });
};

export const submitSebaranProdiRepository = async (
   prisma: PrismaClient,
   id_kegiatan_pendukung: string,
   payload: SebaranKegiatanPendukungPayload[],
) => {
   return await prisma.$transaction(async (tx) => {
      await tx.sebaran_kegiatan_pendukung.deleteMany({
         where: { id_kegiatan_pendukung },
      });

      await tx.sebaran_kegiatan_pendukung.createMany({
         data: payload,
         skipDuplicates: true,
      });
   });
};

export const getSebaranProdiRepository = async (prisma: PrismaClient, id_kegiatan_pendukung: string) => {
   return await prisma.sebaran_kegiatan_pendukung.findMany({
      where: { id_kegiatan_pendukung },
      select: {
         id_kegiatan_pendukung: true,
         id_program_studi: true,
         program_studi: {
            select: {
               nama: true,
               id_fakultas: true,
               tingkat_pend: {
                  select: {
                     jenjang: true,
                  },
               },
               fakultas: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
      },
   });
};

export const getDaftarPesertaRepository = async (prisma: PrismaClient, filter: FilterParamsPeserta) => {
   const where: Prisma.peserta_kegiatan_pendukungWhereInput = {
      ...(filter.id_kegiatan_pendukung && {
         id_kegiatan_pendukung: filter.id_kegiatan_pendukung,
      }),
      ...(filter.id_periode && {
         kegiatan_pendukung: {
            id_periode: filter.id_periode,
         },
      }),
   };

   const queries = {
      data: prisma.peserta_kegiatan_pendukung.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: {
            id: true,
            sudah_isi_nilai: true,
            apakah_ketua: true,
            riwayat_pendidikan: {
               select: {
                  nim: true,
                  mahasiswa: {
                     select: {
                        nama_mahasiswa: true,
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
                  angkatan: true,
                  status_semester: {
                     take: 1,
                     where: {
                        id_semester: filter.id_periode,
                     },
                     select: {
                        semester: true,
                     },
                  },
               },
            },
         },
      }),
      total: prisma.peserta_kegiatan_pendukung.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const cariMahasiswaRepository = async (prisma: PrismaClient, search: string) => {
   const searchOR: Prisma.riwayat_pendidikanWhereInput[] = [
      {
         nim: {
            contains: search,
            mode: "insensitive",
         },
      },
      {
         mahasiswa: {
            nama_mahasiswa: {
               contains: search,
               mode: "insensitive",
            },
         },
      },
   ];

   const where: Prisma.riwayat_pendidikanWhereInput = {
      ...(search && {
         OR: searchOR,
      }),
   };

   return await prisma.riwayat_pendidikan.findMany({
      take: 25,
      where,
      select: {
         id: true,
         nim: true,
         mahasiswa: {
            select: {
               nama_mahasiswa: true,
            },
         },
      },
   });
};

export const createPesertaRepository = async (prisma: PrismaClient, payload: PesertaKegiatanPendukungPayload) => {
   return await prisma.peserta_kegiatan_pendukung.upsert({
      where: {
         id_kegiatan_pendukung_id_riwayat_pendidikan: {
            id_kegiatan_pendukung: payload.id_kegiatan_pendukung,
            id_riwayat_pendidikan: payload.id_riwayat_pendidikan,
         },
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const updatePesertaRepository = async (
   prisma: PrismaClient,
   id_peserta_kegiatan_pendukung: string,
   payload: PesertaKegiatanPendukungPayload,
) => {
   return await prisma.peserta_kegiatan_pendukung.update({
      where: {
         id: id_peserta_kegiatan_pendukung,
      },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deletePesertaRepository = async (prisma: PrismaClient, id_peserta_kegiatan_pendukung: string) => {
   return await prisma.peserta_kegiatan_pendukung.delete({
      where: {
         id: id_peserta_kegiatan_pendukung,
      },
   });
};

export const getDetailPesertaRepository = async (prisma: PrismaClient, id_peserta_kegiatan_pendukung: string) => {
   return await prisma.peserta_kegiatan_pendukung.findUnique({
      where: {
         id: id_peserta_kegiatan_pendukung,
      },
      select: {
         id_kegiatan_pendukung: true,
         id_riwayat_pendidikan: true,
         riwayat_pendidikan: {
            select: {
               nim: true,
               mahasiswa: {
                  select: {
                     nama_mahasiswa: true,
                  },
               },
            },
         },
         sudah_isi_nilai: true,
         apakah_ketua: true,
         id: true,
      },
   });
};

export const getOptionsFormsPembimbingRepository = async (prisma: PrismaClient) => {
   const queries = {
      jenis_pembimbing: prisma.jenis_pembimbing.findMany(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createPembimbingRepository = async (prisma: PrismaClient, payload: PembimbingKegiatanPendukungPayload) => {
   return await prisma.pembimbing_kegiatan_pendukung.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updatePembimbingRepository = async (prisma: PrismaClient, id: string, payload: PembimbingKegiatanPendukungPayload) => {
   return await prisma.pembimbing_kegiatan_pendukung.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const getDaftarPembimbingRepository = async (prisma: PrismaClient, id_kegiatan_pendukung: string) => {
   return await prisma.pembimbing_kegiatan_pendukung.findMany({
      orderBy: { pembimbing_ke: "asc" },
      where: {
         id_kegiatan_pendukung,
      },
      select: {
         id: true,
         jenis_pembimbing: {
            select: {
               nama: true,
            },
         },
         nip_pembimbing: true,
         nama_pembimbing: true,
         no_telepon: true,
         email: true,
         pembimbing_ke: true,
      },
   });
};

export const deletePembimbingRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pembimbing_kegiatan_pendukung.delete({
      where: { id },
   });
};

export const getDetailPembimbingRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pembimbing_kegiatan_pendukung.findUnique({
      where: { id },
      select: {
         id: true,
         id_kegiatan_pendukung: true,
         id_jenis_pembimbing: true,
         nip_pembimbing: true,
         nama_pembimbing: true,
         no_telepon: true,
         email: true,
         pembimbing_ke: true,
      },
   });
};

export const getRincianKegiatanRepository = async (prisma: PrismaClient, filter: RincianKegiatanService) => {
   const where: rincian_kegiatan_pendukungWhereInput = {
      id_kegiatan_pendukung: filter.id_kegiatan_pendukung,
   };

   const queries = {
      data: prisma.rincian_kegiatan_pendukung.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: {
            id: true,
            tanggal_kegiatan: true,
            pembimbing_kegiatan_pendukung: {
               select: {
                  nip_pembimbing: true,
                  nama_pembimbing: true,
               },
            },
            topik: true,
         },
      }),
      total: prisma.rincian_kegiatan_pendukung.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailRincianKegiatanRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.rincian_kegiatan_pendukung.findUnique({
      where: { id },
      select: {
         id: true,
         tanggal_kegiatan: true,
         id_pembimbing_kegiatan_pendukung: true,
         pembimbing_kegiatan_pendukung: {
            select: {
               nip_pembimbing: true,
               nama_pembimbing: true,
               no_telepon: true,
               email: true,
               pembimbing_ke: true,
               jenis_pembimbing: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
         topik: true,
         deskripsi: true,
         link_pendukung: true,
         lampiran_pendukung: true,
      },
   });
};

export const createRincianKegiatanRepository = async (prisma: PrismaClient, payload: RincianKegiatanPendukungPayload) => {
   return await prisma.rincian_kegiatan_pendukung.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRincianKegiatanRepository = async (prisma: PrismaClient, id: string, payload: RincianKegiatanPendukungPayload) => {
   return await prisma.rincian_kegiatan_pendukung.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRincianKegiatanRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.rincian_kegiatan_pendukung.delete({
      where: { id },
   });
};

export const getOptionsFormsRincianKegiatanRepository = async (prisma: PrismaClient, id_kegiatan_pendukung: string) => {
   const queries = {
      pembimbing_kegiatan_pendukung: prisma.pembimbing_kegiatan_pendukung.findMany({
         orderBy: {
            nip_pembimbing: "asc",
         },
         select: {
            id: true,
            nip_pembimbing: true,
            nama_pembimbing: true,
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
