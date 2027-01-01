import type { PrismaClient } from "../../../../../../generated/prisma/client";

export const PESAN_TAHAP_ATURAN_LAIN =
   "Tahap ini bukan milik aturan tugas akhir mahasiswa. Muat ulang halaman, lalu pilih tahap yang tersedia.";

/** Null bila tugas akhir tidak ada. */
export const getAturanMilikTugasAkhirRepository = async (prisma: PrismaClient, id_tugas_akhir: string): Promise<string | null> => {
   const tugasAkhir = await prisma.tugas_akhir.findUnique({
      where: { id: id_tugas_akhir },
      select: { id_aturan_tugas_akhir: true },
   });

   return tugasAkhir?.id_aturan_tugas_akhir ?? null;
};

export const getTahapAturanRepository = async (prisma: PrismaClient, id_aturan_tugas_akhir: string) => {
   const tahap = await prisma.tahap_aturan_tugas_akhir.findMany({
      where: { id_aturan_tugas_akhir },
      orderBy: { urutan: "asc" },
      select: { id: true, urutan: true, tahap_tugas_akhir: { select: { nama: true } } },
   });

   return tahap.map(({ id, urutan, tahap_tugas_akhir }) => ({ id, urutan, nama: tahap_tugas_akhir.nama }));
};

export const tahapMilikAturanRepository = async (prisma: PrismaClient, id: string, id_aturan_tugas_akhir: string): Promise<boolean> => {
   const tahap = await prisma.tahap_aturan_tugas_akhir.findFirst({
      where: { id, id_aturan_tugas_akhir },
      select: { id: true },
   });

   return tahap !== null;
};
