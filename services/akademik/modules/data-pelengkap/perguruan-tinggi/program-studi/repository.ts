import { PrismaClient } from "../../../../../../generated/prisma/client";
import { program_studiWhereInput } from "../../../../../../generated/prisma/models";
import { querystring } from "../../../../common/querystring";
import { AkreditasiProgramStudiPayload } from "../../../../../types/akreditasi_program_studi";
import { InformasiAkademikProgramStudiPayload } from "../../../../../types/informasi_akademik_program_studi";
import { InformasiProgramStudiPayload } from "../../../../../types/informasi_program_studi";
import { KontakProgramStudiPayload } from "../../../../../types/kontak_program_studi";
import { PejabatProgramStudiPayload } from "../../../../../types/pejabat_program_studi";
import { ProgramStudiPayload } from "../../../../../types/program_studi";

export const checkDuplicateKodeRepository = async (prisma: any, kode: string) => {
   return await prisma.program_studi.count({
      where: {
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const checkUpdateDuplicateKodeRepository = async (prisma: any, id: string, kode: string) => {
   return await prisma.program_studi.count({
      where: {
         kode: {
            equals: kode,
            mode: "insensitive",
         },
         id: { not: id },
      },
   });
};

export const checkDuplicateNomorUrutRepository = async (prisma: any, id_fakultas: string, nomor_urut: string, id?: string) => {
   return await prisma.program_studi.count({
      where: {
         id_fakultas,
         nomor_urut,
         ...(id && { id: { not: id } }),
      },
   });
};

export const getOptionsRepository = async (prisma: any) => {
   const [fakultas, tingkat_pend, jenis_aktivitas_mahasiswa, lembaga_akreditasi, akreditasi, kelompok_prodi, kebutuhan_lulusan] =
      await Promise.all([
         prisma.fakultas.findMany({
            orderBy: { nama: "asc" },
            select: {
               id: true,
               nama: true,
            },
         }),
         prisma.tingkat_pend.findMany({
            orderBy: { jenjang: "asc" },
            select: {
               id: true,
               jenjang: true,
               keterangan: true,
            },
         }),
         prisma.jenis_aktivitas_mahasiswa.findMany({
            orderBy: { nama: "asc" },
            select: {
               id: true,
               nama: true,
            },
         }),
         prisma.lembaga_akreditasi.findMany({
            orderBy: { nama: "asc" },
            select: {
               id: true,
               nama: true,
            },
         }),
         prisma.akreditasi.findMany({
            orderBy: { nama: "asc" },
            select: {
               id: true,
               nama: true,
            },
         }),
         prisma.kelompok_prodi.findMany({
            orderBy: { id: "asc" },
            select: {
               id: true,
               nama: true,
            },
         }),
         prisma.kebutuhan_lulusan.findMany({
            orderBy: { nama: "asc" },
            select: {
               id: true,
               nama: true,
            },
         }),
      ]);

   return { fakultas, tingkat_pend, jenis_aktivitas_mahasiswa, lembaga_akreditasi, akreditasi, kelompok_prodi, kebutuhan_lulusan };
};

export const createProgramStudiRepository = async (prisma: any, payload: ProgramStudiPayload) => {
   return await prisma.program_studi.create({
      data: payload,
      select: { id: true },
   });
};

export const updateProgramStudiRepository = async (prisma: any, id: string, payload: ProgramStudiPayload) => {
   return await prisma.program_studi.update({
      where: { id },
      data: payload,
   });
};

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const whereOR: program_studiWhereInput[] = [
      {
         nama: {
            contains: filter.search,
            mode: "insensitive",
         },
      },
      {
         nama_singkat: {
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

   const where: program_studiWhereInput = {
      ...(filter.id_fakultas && {
         id_fakultas: filter.id_fakultas,
      }),
      ...(whereOR && {
         OR: whereOR,
      }),
   };

   const [data, total] = await Promise.all([
      prisma.program_studi.findMany({
         orderBy: { kode: "asc" },
         take: filter.take,
         skip: filter.skip,
         where,
         select: {
            id: true,
            kode: true,
            nama: true,
            nama_singkat: true,
            nomor_urut: true,
            fakultas: {
               select: {
                  nama: true,
               },
            },
            pejabat_program_studi: {
               select: {
                  nama_ketua: true,
                  nama_sekretaris: true,
               },
            },
            status: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
         },
      }),
      prisma.program_studi.count({ where }),
   ]);

   return { data, total };
};

export const deleteRepository = async (prisma: any, id: string) => {
   return await Promise.all([
      prisma.pejabat_program_studi.deleteMany({ where: { id_program_studi: id } }),
      prisma.informasi_akademik_program_studi.deleteMany({ where: { id_program_studi: id } }),
      prisma.akreditasi_program_studi.deleteMany({ where: { id_program_studi: id } }),
      prisma.kontak_program_studi.deleteMany({ where: { id_program_studi: id } }),
      prisma.informasi_program_studi.deleteMany({ where: { id_program_studi: id } }),
      prisma.program_studi.delete({ where: { id } }),
   ]);
};

export const getDetailRepository = async (prisma: any, id_program_studi: string) => {
   return await prisma.program_studi.findUnique({
      where: { id: id_program_studi },
      select: {
         id: true,
         id_fakultas: true,
         kode: true,
         nama: true,
         nama_en: true,
         id_jenjang_pend: true,
         gelar: true,
         gelar_singkat: true,
         gelar_en: true,
         gelar_singkat_en: true,
         status: true,
         status_spmb: true,
         nama_singkat: true,
         nomor_urut: true,
         pejabat_program_studi: {
            select: {
               ketua: true,
               nama_ketua: true,
               sekretaris: true,
               nama_sekretaris: true,
            },
         },
         informasi_akademik_program_studi: {
            select: {
               sks_lulus_minimal: true,
               ipk_lulus_minimal: true,
               tugas_akhir_wajib_untuk_kelulusan: true,
               id_jenis_aktivitas_mahasiswa: true,
               maks_dosen_pembimbing: true,
               maks_dosen_penguji: true,
               jenis_aktivitas_mahasiswa: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
         akreditasi_program_studi: {
            select: {
               id_lembaga_akreditasi: true,
               lembaga_akreditasi: {
                  select: { nama: true },
               },
               id_akreditasi: true,
               akreditasi: {
                  select: { nama: true },
               },
               nilai: true,
               no_sk_akreditasi: true,
               tanggal_sk_akreditasi: true,
               tanggal_berlaku_akreditasi: true,
               tanggal_berakhir_akreditasi: true,
               id_kelompok_prodi: true,
               kelompok_prodi: {
                  select: { nama: true },
               },
               id_kebutuhan_lulusan: true,
               kebutuhan_lulusan: {
                  select: { nama: true },
               },
            },
         },
         kontak_program_studi: {
            select: {
               alamat: true,
               telepon: true,
               email: true,
               website: true,
            },
         },
         informasi_program_studi: {
            select: {
               deskripsi: true,
               visi: true,
               misi: true,
               kompetensi: true,
               capaian: true,
            },
         },
         fakultas: {
            select: {
               nama: true,
            },
         },
         tingkat_pend: {
            select: {
               jenjang: true,
               keterangan: true,
            },
         },
      },
   });
};

export const syncPejabatRepository = async (prisma: any, payload: PejabatProgramStudiPayload) => {
   return await prisma.pejabat_program_studi.upsert({
      where: {
         id_program_studi: payload.id_program_studi,
      },
      create: payload,
      update: payload,
   });
};

export const syncInformasiAkademikRepository = async (prisma: any, payload: InformasiAkademikProgramStudiPayload) => {
   return await prisma.informasi_akademik_program_studi.upsert({
      where: {
         id_program_studi: payload.id_program_studi,
      },
      create: payload,
      update: payload,
   });
};

export const syncAkreditasiRepository = async (prisma: any, payload: AkreditasiProgramStudiPayload) => {
   return await prisma.akreditasi_program_studi.upsert({
      where: {
         id_program_studi: payload.id_program_studi,
      },
      create: payload,
      update: payload,
   });
};

export const syncKontakRepository = async (prisma: any, payload: KontakProgramStudiPayload) => {
   return await prisma.kontak_program_studi.upsert({
      where: {
         id_program_studi: payload.id_program_studi,
      },
      create: payload,
      update: payload,
   });
};

export const syncInformasiRepository = async (prisma: any, payload: InformasiProgramStudiPayload) => {
   return await prisma.informasi_program_studi.upsert({
      where: {
         id_program_studi: payload.id_program_studi,
      },
      create: payload,
      update: payload,
   });
};
