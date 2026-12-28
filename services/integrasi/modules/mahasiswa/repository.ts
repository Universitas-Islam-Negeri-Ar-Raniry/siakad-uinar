import type { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import { whereMahasiswa, type FilterMahasiswa } from "./aturan";

// Hanya kolom yang boleh keluar dari API. Akun database tidak membatasi kolom, jadi select ini satu-satunya penjaga.
const pilihan = {
   nim: true,
   id_periode_masuk: true,
   mahasiswa: { select: { nama_mahasiswa: true } },
   program_studi: {
      select: {
         id: true,
         kode: true,
         nama: true,
         tingkat_pend: { select: { jenjang: true } },
         fakultas: { select: { id: true, kode: true, nama_singkat: true, nama: true } },
      },
   },
   status_mahasiswa: { select: { id: true, nama: true } },
   lulus_do: { select: { jenis_keluar: { select: { id: true, nama: true } } } },
} satisfies Prisma.riwayat_pendidikanSelect;

const pilihanDetail = {
   ...pilihan,
   mahasiswa: {
      select: {
         ...pilihan.mahasiswa.select,
         jenis_kelamin: true,
         tempat_lahir: true,
         tanggal_lahir: true,
         negara: { select: { id: true, nama: true } },
      },
   },
   status_semester: {
      select: {
         id_semester: true,
         semester: true,
         periode: { select: { nama: true } },
         status_mahasiswa: { select: { id: true, nama: true } },
      },
      orderBy: { id_semester: "desc" },
   },
} satisfies Prisma.riwayat_pendidikanSelect;

export type BarisDetail = Prisma.riwayat_pendidikanGetPayload<{ select: typeof pilihanDetail }>;

export type BarisMahasiswa = Prisma.riwayat_pendidikanGetPayload<{ select: typeof pilihan }>;

export const getDetailRepository = (prisma: PrismaClient, nim: string) =>
   prisma.riwayat_pendidikan.findUnique({ where: { nim }, select: pilihanDetail });

export const getDaftarRepository = (prisma: PrismaClient, filter: FilterMahasiswa, take: number, skip: number) =>
   prisma.riwayat_pendidikan.findMany({ where: whereMahasiswa(filter), select: pilihan, orderBy: { nim: "asc" }, take, skip });

export const getTotalRepository = (prisma: PrismaClient, filter: FilterMahasiswa) =>
   prisma.riwayat_pendidikan.count({ where: whereMahasiswa(filter) });
