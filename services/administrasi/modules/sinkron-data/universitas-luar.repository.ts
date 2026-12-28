import type { PrismaClient } from "../../../../generated/prisma/client";
import type { BarisPt } from "./universitas-luar";

const KOLOM = ["kode", "nama", "nama_singkat"] as const;

/** Menambah perguruan tinggi baru dan menimpa kolom yang berbeda. Nilai kosong dari Feeder tidak menghapus nilai tersimpan. */
export const simpanUniversitasLuarRepository = async (prisma: PrismaClient, baris: BarisPt[]) => {
   if (baris.length === 0) return;

   const tersimpan = await prisma.all_pt.findMany({
      where: { id: { in: baris.map((item) => item.id) } },
      select: { id: true, kode: true, nama: true, nama_singkat: true },
   });
   const lama = new Map(tersimpan.map((item) => [item.id, item]));
   const baru = baris.filter((item) => !lama.has(item.id));
   const berubah = baris.filter((item) => {
      const ada = lama.get(item.id);

      return ada && KOLOM.some((kolom) => item[kolom] !== null && item[kolom] !== ada[kolom]);
   });

   if (baru.length === 0 && berubah.length === 0) return;

   await prisma.$transaction([
      prisma.all_pt.createMany({ data: baru, skipDuplicates: true }),
      ...berubah.map(({ id, kode, nama, nama_singkat }) =>
         prisma.all_pt.update({
            where: { id },
            data: { kode: kode ?? undefined, nama, nama_singkat: nama_singkat ?? undefined },
            select: { id: true },
         }),
      ),
   ]);
};
