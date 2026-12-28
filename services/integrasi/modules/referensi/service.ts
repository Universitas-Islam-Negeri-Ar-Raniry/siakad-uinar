import type { PrismaClient } from "../../../../generated/prisma/client";
import {
   getFakultasRepository,
   getJenisKeluarRepository,
   getPeriodeRepository,
   getProgramStudiRepository,
   getStatusMahasiswaRepository,
} from "./repository";

const keTanggal = (nilai: Date | string | null) => (nilai ? new Date(nilai).toISOString().slice(0, 10) : null);

export const getFakultasService = async (prisma: PrismaClient) => {
   const daftar = await getFakultasRepository(prisma);

   return { success: true, data: daftar.map(({ id, kode, nama_singkat, nama }) => ({ id, kode, singkatan: nama_singkat, nama })) };
};

export const getProgramStudiService = async (prisma: PrismaClient) => {
   const daftar = await getProgramStudiRepository(prisma);

   return {
      success: true,
      data: daftar.map(({ status, tingkat_pend, ...item }) => ({ ...item, jenjang: tingkat_pend.jenjang, aktif: status === "AKTIF" })),
   };
};

export const getPeriodeService = async (prisma: PrismaClient) => {
   const daftar = await getPeriodeRepository(prisma);

   return {
      success: true,
      data: daftar.map((item) => ({
         id_periode: Number(item.id_periode),
         nama: item.nama,
         aktif: item.status === "AKTIF",
         tanggal_awal_kuliah: keTanggal(item.tanggal_awal_kuliah),
         tanggal_akhir_kuliah: keTanggal(item.tanggal_akhir_kuliah),
      })),
   };
};

export const getStatusService = async (prisma: PrismaClient) => {
   const [keluar, status] = await Promise.all([getJenisKeluarRepository(prisma), getStatusMahasiswaRepository(prisma)]);

   return {
      success: true,
      data: [
         ...keluar.map(({ id, nama }) => ({ jenis: "JENIS_KELUAR", kode: id, nama })),
         ...status.map(({ id, nama }) => ({ jenis: "STATUS_MAHASISWA", kode: id, nama })),
      ],
   };
};
