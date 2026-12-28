import type { PrismaClient } from "../../../../generated/prisma/client";
import type { BarisProdi } from "./prodi-luar";

const KOLOM = [
   "id_perguruan_tinggi",
   "kode_perguruan_tinggi",
   "nama_perguruan_tinggi",
   "kode_program_studi",
   "nama_program_studi",
   "status",
   "id_jenjang_pendidikan",
   "nama_jenjang_pendidikan",
] as const;

/** Menambah prodi baru dan menimpa kolom yang berbeda. Nilai kosong dari Feeder tidak menghapus nilai tersimpan. */
export const simpanProdiLuarRepository = async (prisma: PrismaClient, baris: BarisProdi[]) => {
   if (baris.length === 0) return;

   const tersimpan = await prisma.all_prodi.findMany({ where: { id_prodi: { in: baris.map((item) => item.id_prodi) } } });
   const lama = new Map(tersimpan.map((item) => [item.id_prodi, item]));
   const baru = baris.filter((item) => !lama.has(item.id_prodi));
   const berubah = baris.filter((item) => {
      const ada = lama.get(item.id_prodi);

      return ada && KOLOM.some((kolom) => item[kolom] !== null && item[kolom] !== ada[kolom]);
   });

   if (baru.length === 0 && berubah.length === 0) return;

   await prisma.$transaction([
      prisma.all_prodi.createMany({ data: baru, skipDuplicates: true }),
      ...berubah.map(({ id_prodi, ...item }) =>
         prisma.all_prodi.update({
            where: { id_prodi },
            data: {
               id_perguruan_tinggi: item.id_perguruan_tinggi,
               kode_perguruan_tinggi: item.kode_perguruan_tinggi ?? undefined,
               nama_perguruan_tinggi: item.nama_perguruan_tinggi ?? undefined,
               kode_program_studi: item.kode_program_studi ?? undefined,
               nama_program_studi: item.nama_program_studi,
               status: item.status ?? undefined,
               id_jenjang_pendidikan: item.id_jenjang_pendidikan ?? undefined,
               nama_jenjang_pendidikan: item.nama_jenjang_pendidikan ?? undefined,
            },
            select: { id_prodi: true },
         }),
      ),
   ]);
};
