import type { PrismaClient } from "../../../../generated/prisma/client";
import type { KurikulumProdiBaru, ReferensiKurikulum } from "./kurikulum-prodi";

export const getReferensiKurikulumRepository = async (prisma: PrismaClient): Promise<ReferensiKurikulum> => {
   const [prodi, tahunKurikulum] = await Promise.all([
      prisma.program_studi.findMany({ select: { id: true, kode: true } }),
      prisma.tahun_kurikulum.findMany({ select: { id: true, tahun: true }, orderBy: { id_periode: "desc" } }),
   ]);

   return {
      prodi: new Map(prodi.map((item) => [item.kode, item.id])),
      // Tahun yang punya dua periode memakai periode ganjil: urutannya menurun, jadi yang ganjil menimpa yang genap.
      tahun: new Map(tahunKurikulum.map((item) => [Number(item.tahun), item.id])),
   };
};

/** Hanya menambah pasangan prodi dan tahun yang belum ada; mengembalikan jumlah yang ditambahkan. */
export const tambahKurikulumProdiRepository = async (prisma: PrismaClient, kurikulum: KurikulumProdiBaru[], username: string | null) => {
   if (kurikulum.length === 0) return 0;

   const create_at = new Date();
   const { count } = await prisma.kurikulum_prodi.createMany({
      data: kurikulum.map((item) => ({ ...item, create_at, user_modified: username })),
      skipDuplicates: true,
   });

   return count;
};
