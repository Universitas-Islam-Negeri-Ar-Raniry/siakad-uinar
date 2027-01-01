import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { saringProdi } from "../../../../middleware/akses-operator";
import type { StatusKrs } from "../../../../../types/status_krs";
import { DateHelper } from "../../../../common/date";

export type FilterKrs = {
   take: number;
   skip: number;
   id_periode: number;
   search?: string;
   id_prodi?: string;
   angkatan?: number;
   status?: StatusKrs;
   cakupan?: string[];
};

const selectRingkasan = {
   id: true,
   status: true,
   id_periode: true,
   catatan: true,
   update_at: true,
   riwayat_pendidikan: {
      select: {
         nim: true,
         id_periode_masuk: true,
         mahasiswa: { select: { nama_mahasiswa: true } },
         program_studi: {
            select: {
               nama: true,
               tingkat_pend: { select: { jenjang: true } },
            },
         },
      },
   },
   status_semester: {
      select: {
         semester: true,
         sks_semester: true,
         id_status_mahasiswa: true,
         status_mahasiswa: { select: { nama: true } },
      },
   },
   krs_detail: {
      select: { kelas_kuliah: { select: { matakuliah: { select: { sks: true } } } } },
   },
} satisfies Prisma.krsSelect;

/** Detail yang sudah bernilai; KRS yang memilikinya tidak boleh dibuka kembali. */
const sudahBernilai: Prisma.krs_detailWhereInput = {
   OR: [{ nilai_angka: { not: null } }, { nilai_huruf: { not: null } }, { nilai_indeks: { not: null } }],
};

export const getPeriodeAktifRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findFirst({
      where: { status: "AKTIF" },
      orderBy: { id_periode: "desc" },
      select: { id_periode: true, nama: true },
   });
};

export const getAllRepository = async (prisma: PrismaClient, filter: FilterKrs) => {
   const pencarian = { contains: filter.search, mode: "insensitive" as const };
   const where: Prisma.krsWhereInput = {
      id_periode: filter.id_periode,
      riwayat_pendidikan: {
         AND: [saringProdi(filter.cakupan)],
         ...(filter.id_prodi && { id_prodi: filter.id_prodi }),
         ...(filter.angkatan && { id_periode_masuk: { gte: filter.angkatan * 10, lt: (filter.angkatan + 1) * 10 } }),
         ...(filter.search && { OR: [{ nim: pencarian }, { mahasiswa: { nama_mahasiswa: pencarian } }] }),
      },
   };
   const cari = (tambahan: Prisma.krsWhereInput, orderBy: Prisma.krsOrderByWithRelationInput[], skip: number, take: number) =>
      take > 0 ? prisma.krs.findMany({ where: { AND: [where, tambahan] }, orderBy, skip, take, select: selectRingkasan }) : [];

   const urutNim: Prisma.krsOrderByWithRelationInput = { riwayat_pendidikan: { nim: "asc" } };
   const urutPengajuan: Prisma.krsOrderByWithRelationInput[] = [{ update_at: { sort: "asc", nulls: "last" } }, urutNim];

   if (filter.status) {
      const status = { status: filter.status };
      const [data, total] = await Promise.all([
         cari(status, filter.status === "PENGAJUAN" ? urutPengajuan : [urutNim], filter.skip, filter.take),
         prisma.krs.count({ where: { AND: [where, status] } }),
      ]);

      return { data, total };
   }

   // PENGAJUAN ada di tengah urutan enum, jadi KRS yang menunggu diambil lebih dulu lalu disambung sisanya.
   const menunggu = { status: "PENGAJUAN" as const };
   const lainnya: Prisma.krsWhereInput = { OR: [{ status: null }, { status: { not: "PENGAJUAN" } }] };
   const [total, totalMenunggu] = await Promise.all([
      prisma.krs.count({ where }),
      prisma.krs.count({ where: { AND: [where, menunggu] } }),
   ]);
   const ambilMenunggu = Math.min(Math.max(totalMenunggu - filter.skip, 0), filter.take);
   const [atas, bawah] = await Promise.all([
      cari(menunggu, urutPengajuan, filter.skip, ambilMenunggu),
      cari(lainnya, [urutNim], Math.max(filter.skip - totalMenunggu, 0), filter.take - ambilMenunggu),
   ]);

   return { data: [...atas, ...bawah], total };
};

export const getOptionsRepository = async (prisma: PrismaClient, cakupan?: string[]) => {
   const [program_studi, periode] = await Promise.all([
      prisma.program_studi.findMany({
         where: cakupan && { id: { in: cakupan } },
         orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
         select: { id: true, nama: true, tingkat_pend: { select: { jenjang: true } } },
      }),
      prisma.periode.findMany({ orderBy: { id_periode: "desc" }, select: { id_periode: true } }),
   ]);

   return { program_studi, periode };
};

export const getRingkasanRepository = async (prisma: PrismaClient, id: string[]) => {
   return await prisma.krs.findMany({
      where: { id: { in: id } },
      orderBy: { riwayat_pendidikan: { nim: "asc" } },
      select: selectRingkasan,
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.krs.findUnique({
      where: { id },
      select: {
         ...selectRingkasan,
         periode: { select: { nama: true } },
         _count: { select: { krs_detail: { where: sudahBernilai } } },
         krs_detail: {
            orderBy: { kelas_kuliah: { matakuliah: { nama: "asc" } } },
            select: {
               id: true,
               kelas_kuliah: {
                  select: {
                     nama: true,
                     matakuliah: { select: { kode: true, nama: true, sks: true } },
                     matakuliah_kurikulum: { select: { semester: true } },
                     kelas_kuliah_jadwal: {
                        take: 1,
                        orderBy: { sesi: "asc" },
                        select: {
                           tanggal: true,
                           jam_mulai: { select: { waktu: true } },
                           jam_selesai: { select: { waktu: true } },
                           ruang_kuliah: { select: { kode: true, nama: true } },
                        },
                     },
                  },
               },
            },
         },
      },
   });
};

/** Hanya KRS yang masih PENGAJUAN yang berubah. Mengembalikan ID KRS yang benar-benar disetujui. */
export const setujuiKrsRepository = async (prisma: PrismaClient, id: string[], user_modified?: string): Promise<string[]> => {
   const jejak = { user_modified, update_at: DateHelper.now() };

   return await prisma.$transaction(async (tx) => {
      const disetujui = await tx.krs.updateManyAndReturn({
         where: { id: { in: id }, status: "PENGAJUAN" },
         data: { status: "DISETUJUI", catatan: null, ...jejak },
         select: { id: true },
      });
      const idDisetujui = disetujui.map((item) => item.id);

      await tx.krs_detail.updateMany({ where: { id_krs: { in: idDisetujui } }, data: { status: "DISETUJUI", ...jejak } });

      return idDisetujui;
   });
};

/** Mengembalikan KRS ke DRAFT; false bila statusnya sudah berubah atau sudah ada nilainya. */
export const kembalikanKrsRepository = async (
   prisma: PrismaClient,
   { id, status_awal, catatan, user_modified }: { id: string; status_awal: StatusKrs; catatan: string; user_modified?: string },
): Promise<boolean> => {
   const jejak = { user_modified, update_at: DateHelper.now() };

   return await prisma.$transaction(async (tx) => {
      const { count } = await tx.krs.updateMany({
         where: { id, status: status_awal, krs_detail: { none: sudahBernilai } },
         data: { status: "DRAFT", catatan, ...jejak },
      });

      if (count === 0) return false;

      await tx.krs_detail.updateMany({ where: { id_krs: id }, data: { status: "DRAFT", ...jejak } });

      return true;
   });
};
