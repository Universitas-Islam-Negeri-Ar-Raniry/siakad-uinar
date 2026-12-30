import type { PrismaClient } from "../../../../generated/prisma/client";
import { getReferensiKurikulumRepository } from "./kurikulum-prodi.repository";
import type { MataKuliahBaru, ReferensiMataKuliah } from "./mata-kuliah";

/** Tidak tersedia di Sevima; nilainya sama dengan sinkron mata kuliah di layanan akademik. */
const NILAI_BAWAAN = {
   sks_praktek_lapangan: 0,
   ada_sap: "TIDAK_ADA",
   ada_silabus: "TIDAK_ADA",
   ada_bahan_ajar: "TIDAK_ADA",
   ada_acara_praktek: "TIDAK_ADA",
   ada_diktat: "TIDAK_ADA",
} as const;

export const getReferensiMataKuliahRepository = async (prisma: PrismaClient): Promise<ReferensiMataKuliah> => {
   const [kurikulum, kelompok, jenis] = await Promise.all([
      getReferensiKurikulumRepository(prisma),
      prisma.kelompok_matakuliah.findMany({ select: { id: true } }),
      prisma.mapping_jenis_matakuliah.findMany({ select: { id: true, nama: true } }),
   ]);

   return {
      ...kurikulum,
      kelompok: new Set(kelompok.map((item) => item.id)),
      jenis: new Map(jenis.map((item) => [item.nama, item.id])),
   };
};

/** Hanya menambah kode yang belum ada; mengembalikan jumlah yang ditambahkan. */
export const tambahMataKuliahRepository = async (prisma: PrismaClient, mataKuliah: MataKuliahBaru[], username: string | null) => {
   if (mataKuliah.length === 0) return 0;

   const create_at = new Date();
   const { count } = await prisma.matakuliah.createMany({
      data: mataKuliah.map((item) => ({ ...item, ...NILAI_BAWAAN, create_at, user_modified: username })),
      skipDuplicates: true,
   });

   return count;
};
