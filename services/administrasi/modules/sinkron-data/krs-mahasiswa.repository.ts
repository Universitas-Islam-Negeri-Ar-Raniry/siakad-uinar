import type { PrismaClient } from "../../../../generated/prisma/client";
import type { KrsMahasiswa } from "./krs-mahasiswa";
import type { BarisStatusSemester } from "./status-semester";
import { NILAI_BAWAAN_STATUS_SEMESTER } from "./status-semester.repository";

const BATAS_TRANSAKSI_MS = 60_000;

/** Periode yang kelasnya sudah disinkronkan, dimulai dari yang terbaru. */
export const getPeriodeBerkelasRepository = async (prisma: PrismaClient) => {
   const periode = await prisma.periode.findMany({
      where: { kelas_kuliah: { some: { id_sevima: { not: null } } } },
      select: { id_periode: true },
      orderBy: { id_periode: "desc" },
   });

   return periode.map((item) => Number(item.id_periode));
};

/** ID kelas SIAKAD menurut ID Sevima untuk satu periode. */
export const getKelasPeriodeRepository = async (prisma: PrismaClient, id_periode: number) => {
   const kelas = await prisma.kelas_kuliah.findMany({
      where: { id_periode, id_sevima: { not: null } },
      select: { id: true, id_sevima: true },
   });

   return new Map(kelas.map((item) => [String(item.id_sevima), item.id]));
};

export const getRiwayatMenurutNimRepository = async (prisma: PrismaClient, nim: string[]) => {
   const riwayat = await prisma.riwayat_pendidikan.findMany({ where: { nim: { in: nim } }, select: { id: true, nim: true } });

   return new Map(riwayat.map((item) => [item.nim, item.id]));
};

/**
 * Menambah status semester, KRS, dan mata kuliah KRS yang belum ada, lalu menaikkan yang sudah disetujui di Sevima.
 * Status semester yang sudah ada tidak diubah. Mengembalikan jumlah mata kuliah KRS yang ditambah atau disetujui.
 */
export const simpanKrsRepository = async (
   prisma: PrismaClient,
   id_periode: number,
   { statusSemester, krs }: { statusSemester: BarisStatusSemester[]; krs: KrsMahasiswa[] },
   username: string | null,
) => {
   if (krs.length === 0) return 0;

   const waktu = new Date();
   const jejak = { create_at: waktu, user_modified: username };
   const disetujui = { status: "DISETUJUI" as const, update_at: waktu, user_modified: username };

   return await prisma.$transaction(
      async (tx) => {
         await tx.status_semester.createMany({
            data: statusSemester.map((item) => ({ ...item, ...NILAI_BAWAAN_STATUS_SEMESTER, ...jejak })),
            skipDuplicates: true,
         });
         await tx.krs.createMany({
            data: krs.map(({ id_riwayat_pendidikan, status }) => ({ id_riwayat_pendidikan, id_periode, status, ...jejak })),
            skipDuplicates: true,
         });

         const tersimpan = await tx.krs.findMany({
            where: { id_periode, id_riwayat_pendidikan: { in: krs.map((item) => item.id_riwayat_pendidikan) } },
            select: {
               id: true,
               id_riwayat_pendidikan: true,
               status: true,
               krs_detail: { where: { status: { not: "DISETUJUI" } }, select: { id: true, id_kelas_kuliah: true } },
            },
         });
         const menurutRiwayat = new Map(krs.map((item) => [item.id_riwayat_pendidikan, item]));
         const idKrsDisetujui: string[] = [];
         const idDetailDisetujui: string[] = [];
         for (const item of tersimpan) {
            const sevima = menurutRiwayat.get(item.id_riwayat_pendidikan);
            if (sevima?.status !== "DISETUJUI") continue;

            if (item.status !== "DISETUJUI") idKrsDisetujui.push(item.id);
            for (const detail of item.krs_detail) {
               if (sevima.id_kelas_kuliah.includes(detail.id_kelas_kuliah)) idDetailDisetujui.push(detail.id);
            }
         }
         if (idKrsDisetujui.length > 0) await tx.krs.updateMany({ where: { id: { in: idKrsDisetujui } }, data: disetujui });
         if (idDetailDisetujui.length > 0) await tx.krs_detail.updateMany({ where: { id: { in: idDetailDisetujui } }, data: disetujui });

         const { count } = await tx.krs_detail.createMany({
            data: tersimpan.flatMap(({ id, id_riwayat_pendidikan }) => {
               const sevima = menurutRiwayat.get(id_riwayat_pendidikan);
               return (sevima?.id_kelas_kuliah ?? []).map((id_kelas_kuliah) => ({
                  id_krs: id,
                  id_kelas_kuliah,
                  status: sevima?.status,
                  ...jejak,
               }));
            }),
            skipDuplicates: true,
         });

         return count + idDetailDisetujui.length;
      },
      { timeout: BATAS_TRANSAKSI_MS },
   );
};

/** Menyamakan `terisi` dengan jumlah mahasiswa di KRS, karena portal memakainya untuk memeriksa kapasitas kelas. */
export const samakanTerisiRepository = async (prisma: PrismaClient, id_periode: number, idKelas: Set<string>) => {
   const [kelas, jumlah] = await Promise.all([
      prisma.kelas_kuliah.findMany({ where: { id_periode }, select: { id: true, terisi: true } }),
      prisma.krs_detail.groupBy({ by: ["id_kelas_kuliah"], where: { kelas_kuliah: { id_periode } }, _count: { _all: true } }),
   ]);
   const jumlahMenurutKelas = new Map(jumlah.map((item) => [item.id_kelas_kuliah, item._count._all]));

   const perJumlah = new Map<number, string[]>();
   for (const { id, terisi } of kelas) {
      const seharusnya = jumlahMenurutKelas.get(id) ?? 0;
      if (!idKelas.has(id) || (terisi !== null && Number(terisi) === seharusnya)) continue;

      const daftar = perJumlah.get(seharusnya);
      if (daftar) daftar.push(id);
      else perJumlah.set(seharusnya, [id]);
   }

   // Satu perintah untuk tiap nilai, bukan untuk tiap kelas. Tanpa transaksi: tiap perintah berdiri sendiri dan
   // aman diulang, sedangkan jumlahnya bisa ratusan sehingga melewati batas waktu transaksi.
   for (const [terisi, id] of perJumlah) {
      await prisma.kelas_kuliah.updateMany({ where: { id: { in: id } }, data: { terisi } });
   }
};
