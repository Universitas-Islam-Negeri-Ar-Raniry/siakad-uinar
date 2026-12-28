import type { PrismaClient } from "../../../../generated/prisma/client";
import { getRekapRepository, type FilterRekap } from "./repository";

export const getRekapService = async (prisma: PrismaClient, filter: FilterRekap) => {
   const daftar = await getRekapRepository(prisma, filter);

   return {
      success: true,
      data: daftar.map((item) => ({
         program_studi: { id: item.id_prodi, kode: item.kode_prodi, nama: item.nama_prodi },
         fakultas: { id: item.id_fakultas, kode: item.kode_fakultas, singkatan: item.singkatan_fakultas, nama: item.nama_fakultas },
         angkatan: item.angkatan,
         status: item.status_jenis ? { jenis: item.status_jenis, kode: item.status_kode, nama: item.status_nama } : null,
         jumlah: item.jumlah,
      })),
   };
};
