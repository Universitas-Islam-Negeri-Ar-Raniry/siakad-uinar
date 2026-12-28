import type { PrismaClient } from "../../../../generated/prisma/client";

export const getFakultasRepository = (prisma: PrismaClient) =>
   prisma.fakultas.findMany({ select: { id: true, kode: true, nama_singkat: true, nama: true }, orderBy: { kode: "asc" } });

export const getProgramStudiRepository = (prisma: PrismaClient) =>
   prisma.program_studi.findMany({
      select: { id: true, kode: true, nama: true, id_fakultas: true, status: true, tingkat_pend: { select: { jenjang: true } } },
      orderBy: { kode: "asc" },
   });

export const getPeriodeRepository = (prisma: PrismaClient) =>
   prisma.periode.findMany({
      select: { id_periode: true, nama: true, status: true, tanggal_awal_kuliah: true, tanggal_akhir_kuliah: true },
      orderBy: { id_periode: "desc" },
   });

export const getStatusMahasiswaRepository = (prisma: PrismaClient) =>
   prisma.status_mahasiswa.findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } });

export const getJenisKeluarRepository = (prisma: PrismaClient) =>
   prisma.jenis_keluar.findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } });
