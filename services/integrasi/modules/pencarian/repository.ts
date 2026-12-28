import type { Prisma, PrismaClient } from "../../../../generated/prisma/client";

// Hanya kolom yang boleh keluar dari API. Akun database tidak membatasi kolom, jadi select ini satu-satunya penjaga.
const pilihan = {
   nim: true,
   id_status_mahasiswa: true,
   mahasiswa: {
      select: {
         nama_mahasiswa: true,
         tempat_lahir: true,
         tanggal_lahir: true,
         jalan: true,
         dusun: true,
         rt: true,
         rw: true,
         kelurahan: true,
         negara: { select: { nama: true } },
      },
   },
   program_studi: { select: { kode: true, nama: true, fakultas: { select: { id: true, nama_singkat: true, nama: true } } } },
   lulus_do: { select: { id_jenis_keluar: true } },
   status_semester: {
      select: { id_semester: true, semester: true, id_status_mahasiswa: true, periode: { select: { nama: true } } },
      orderBy: { id_semester: "desc" },
   },
   tugas_akhir: {
      where: { status: { not: "TIDAK_AKTIF" } },
      select: { judul: true },
      orderBy: { tanggal_pengajuan: "desc" },
      take: 1,
   },
} satisfies Prisma.riwayat_pendidikanSelect;

export type BarisPencarian = Prisma.riwayat_pendidikanGetPayload<{ select: typeof pilihan }>;

export const getPeriodeAktifRepository = (prisma: PrismaClient) =>
   prisma.periode.findFirst({ where: { status: "AKTIF" }, select: { id_periode: true, nama: true }, orderBy: { id_periode: "desc" } });

export const getPeriodeRepository = (prisma: PrismaClient, id_periode: number) =>
   prisma.periode.findUnique({ where: { id_periode }, select: { id_periode: true, nama: true } });

export const getMahasiswaRepository = (prisma: PrismaClient, nim: string) =>
   prisma.riwayat_pendidikan.findUnique({ where: { nim }, select: pilihan });
