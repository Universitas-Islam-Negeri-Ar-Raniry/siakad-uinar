import { PrismaClient } from "../../../../../../generated/prisma/client";
import { aktivitas_prestasiWhereInput } from "../../../../../../generated/prisma/models";
import { AktivitasPrestasiPayload } from "../../../../../types/aktivitas_prestasi";
import { PenanggungJawabAktivitasPayload } from "../../../../../types/penanggung_jawab_aktivitas";
import { StatusValidAktivitas } from "../../../../../types/status_valid_aktivitas";
import { DateHelper } from "../../../../common/date";
import { querystring } from "../../../../common/querystring";
import { deleteGoogleDriveFile } from "../../../../lib/google-drive";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const whereOR: aktivitas_prestasiWhereInput[] = [
      {
         nama_aktivitas: {
            contains: filter.search,
            mode: "insensitive",
         },
      },
      {
         riwayat_pendidikan: {
            nim: {
               contains: filter.search,
               mode: "insensitive",
            },
         },
      },
      {
         riwayat_pendidikan: {
            mahasiswa: {
               nama_mahasiswa: {
                  contains: filter.search,
                  mode: "insensitive",
               },
            },
         },
      },
   ];

   const where: aktivitas_prestasiWhereInput = {
      ...(whereOR && {
         OR: whereOR,
      }),
      ...(filter.id_periode && {
         id_periode: Number(filter.id_periode),
      }),
      ...(filter.id_jenis_aktivitas_mahasiswa && {
         kelompok_aktivitas_mahasiswa: {
            id_jenis_aktivitas_mahasiswa: Number(filter.id_jenis_aktivitas_mahasiswa),
         },
      }),
      ...(filter.id_kelompok_aktivitas_mahasiswa && {
         id_kelompok_aktivitas_mahasiswa: filter.id_kelompok_aktivitas_mahasiswa,
      }),
      ...(filter.valid && {
         valid: filter.valid as StatusValidAktivitas,
      }),
   };

   const queries = {
      data: prisma.aktivitas_prestasi.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         orderBy: { id_periode: "desc" },
         select: {
            id: true,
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
               },
            },
            nama_aktivitas: true,
            tanggal_mulai: true,
            kelompok_aktivitas_mahasiswa: {
               select: {
                  poin: true,
               },
            },
            valid: true,
            tampil_di_skpi: true,
            periode: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      total: prisma.aktivitas_prestasi.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: AktivitasPrestasiPayload) => {
   return await prisma.aktivitas_prestasi.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: {
         id: true,
      },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: AktivitasPrestasiPayload) => {
   return await prisma.aktivitas_prestasi.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
      select: {
         id: true,
      },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   const dokumen = await prisma.aktivitas_prestasi.findUnique({
      where: { id },
      select: {
         link_dokumen_pendukung: true,
      },
   });

   if (dokumen?.link_dokumen_pendukung) {
      await deleteGoogleDriveFile(dokumen?.link_dokumen_pendukung);
   }

   return await prisma.$transaction(async (tx) => {
      await tx.penanggung_jawab_aktivitas.deleteMany({
         where: { id_aktivitas_prestasi: id },
      });

      await tx.aktivitas_prestasi.delete({
         where: { id },
      });
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.aktivitas_prestasi.findUnique({
      where: { id },
      include: {
         jenis_dokumen_pendukung: {
            select: {
               nama: true,
            },
         },
         kelompok_aktivitas_mahasiswa: {
            select: {
               nama: true,
               jenis_aktivitas_mahasiswa: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
         peringkat_aktivitas: {
            select: {
               nama: true,
            },
         },
         periode: {
            select: {
               nama: true,
            },
         },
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
            },
         },
         tingkat_prestasi: {
            select: {
               nama: true,
            },
         },
         penanggung_jawab_aktivitas: {
            select: {
               id: true,
               nip: true,
               nama: true,
            },
         },
      },
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      kelompok_aktivitas_mahasiswa: prisma.kelompok_aktivitas_mahasiswa.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
      jenis_dokumen_pendukung: prisma.jenis_dokumen_pendukung.findMany({
         select: {
            id: true,
            nama: true,
         },
      }),
      peringkat_aktivitas: prisma.peringkat_aktivitas.findMany({
         select: {
            id: true,
            nama: true,
         },
      }),
      tingkat_prestasi: prisma.tingkat_prestasi.findMany({
         select: {
            id: true,
            nama: true,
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
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getFilterOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode
         .findMany({
            orderBy: { id_periode: "desc" },
            select: {
               id_periode: true,
               nama: true,
            },
         })
         .then((items) => items.filter((e) => !String(e.id_periode).endsWith("3"))),
      jenis_aktivitas_mahasiswa: prisma.jenis_aktivitas_mahasiswa.findMany({
         where: { untuk_kampus_merdeka: false },
         select: {
            id: true,
            nama: true,
         },
      }),
      kelompok_aktivitas_mahasiswa: prisma.kelompok_aktivitas_mahasiswa.findMany({
         orderBy: { nama: "asc" },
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

export const uploadDokumenRepository = async (prisma: PrismaClient, id: string, payload: Partial<AktivitasPrestasiPayload>) => {
   return await prisma.aktivitas_prestasi.update({
      where: { id },
      data: { ...payload },
   });
};

export const upsertPenanggungJawabRepository = async (prisma: PrismaClient, payload: PenanggungJawabAktivitasPayload[]) => {
   return Promise.all(
      payload.map((item) =>
         prisma.penanggung_jawab_aktivitas.upsert({
            where: {
               nip_id_aktivitas_prestasi: {
                  nip: item.nip,
                  id_aktivitas_prestasi: item.id_aktivitas_prestasi,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const deletePenanggungJawabRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.penanggung_jawab_aktivitas.delete({
      where: { id },
   });
};
