import type { PrismaClient } from "../../../../generated/prisma/client";
import { tanggalPertemuan, type JadwalKelas, type KelasBerjadwal, type ReferensiJadwal, type RuangBaru } from "./jadwal-kuliah";

/** Batas bawaan Prisma 5 detik terlalu pendek untuk database produksi. */
const BATAS_TRANSAKSI_MS = 60_000;

/** Plugin Prisma (prisma/prisma.ts) mengubah semua Date hasil query menjadi teks ISO, walau tipenya tetap Date. */
const keTanggal = (nilai: Date | string) => new Date(nilai);

/** Periode yang kelasnya punya tanggal mulai, dimulai dari yang terbaru. Tanpa tanggal itu pertemuan tidak bisa dihitung. */
export const getPeriodeBertanggalRepository = async (prisma: PrismaClient) => {
   const periode = await prisma.periode.findMany({
      where: { kelas_kuliah: { some: { id_sevima: { not: null }, tanggal_mulai: { not: null } } } },
      select: { id_periode: true },
      orderBy: { id_periode: "desc" },
   });

   return periode.map((item) => Number(item.id_periode));
};

export const getKodeRuangRepository = async (prisma: PrismaClient) => {
   const ruang = await prisma.ruang_kuliah.findMany({ select: { kode: true } });

   return new Set(ruang.map((item) => item.kode));
};

export const tambahRuangRepository = async (prisma: PrismaClient, ruang: RuangBaru[], username: string | null) => {
   if (ruang.length === 0) return 0;

   const create_at = new Date();
   const { count } = await prisma.ruang_kuliah.createMany({
      data: ruang.map((item) => ({ ...item, create_at, user_modified: username })),
      skipDuplicates: true,
   });

   return count;
};

export const getReferensiJadwalRepository = async (prisma: PrismaClient): Promise<ReferensiJadwal> => {
   const [ruang, slot, jenis] = await Promise.all([
      prisma.ruang_kuliah.findMany({ select: { id: true, kode: true } }),
      prisma.slot_waktu.findMany({ select: { id: true, waktu: true } }),
      prisma.jenis_pertemuan.findMany({ where: { nama: { in: ["Kuliah", "Praktikum"] } }, select: { id: true, nama: true } }),
   ]);

   const id_kuliah = jenis.find((item) => item.nama === "Kuliah")?.id;
   if (!id_kuliah) throw new Error('Jenis pertemuan "Kuliah" belum ada di SIAKAD');

   return {
      ruang: new Map(ruang.map((item) => [item.kode, item.id])),
      slot: new Map(slot.map((item) => [keTanggal(item.waktu).toISOString().slice(11, 16), item.id])),
      id_kuliah,
      id_praktikum: jenis.find((item) => item.nama === "Praktikum")?.id ?? id_kuliah,
   };
};

/** Jadwal yang belum disentuh di SIAKAD sejak dibuat, sehingga aman diganti. */
const BELUM_DISENTUH = {
   update_at: null,
   status_jadwal: "TERJADWAL" as const,
   rencana_materi: null,
   realisasi_materi: null,
   presensi_mahasiswa: { none: {} },
};

export const getKelasBerjadwalRepository = async (prisma: PrismaClient, id_periode: number): Promise<KelasBerjadwal[]> => {
   const kelas = await prisma.kelas_kuliah.findMany({
      where: { id_periode, id_sevima: { not: null }, tanggal_mulai: { not: null } },
      select: {
         id: true,
         id_sevima: true,
         tanggal_mulai: true,
         jumlah_pertemuan: true,
         kelas_kuliah_dosen_pengajar: { where: { status: "UTAMA" }, orderBy: { id: "asc" }, take: 1, select: { id: true } },
         kelas_kuliah_jadwal: {
            orderBy: { sesi: "asc" },
            take: 1,
            select: { tanggal: true, id_jam_mulai: true, id_jam_selesai: true, id_ruang_kuliah: true, id_jenis_pertemuan: true },
         },
         _count: { select: { kelas_kuliah_jadwal: { where: { NOT: BELUM_DISENTUH } } } },
      },
   });

   return kelas.map(({ kelas_kuliah_jadwal: [lama], ...item }) => ({
      id: item.id,
      id_sevima: item.id_sevima as string,
      tanggal_mulai: keTanggal(item.tanggal_mulai as Date),
      jumlah_pertemuan: Number(item.jumlah_pertemuan),
      id_dosen: item.kelas_kuliah_dosen_pengajar[0]?.id ?? null,
      lama: lama ? { ...lama, tanggal: keTanggal(lama.tanggal) } : null,
      terkunci: item._count.kelas_kuliah_jadwal > 0,
   }));
};

/** Menulis semua pertemuan tiap kelas. Jadwal lamanya, bila ada, dihapus dulu dalam transaksi yang sama. */
export const simpanJadwalRepository = async (prisma: PrismaClient, id_periode: number, jadwal: JadwalKelas[], username: string | null) => {
   const jejak = { create_at: new Date(), user_modified: username };

   await prisma.$transaction(
      async (tx) => {
         await tx.kelas_kuliah_jadwal.deleteMany({
            where: { id_kelas_kuliah: { in: jadwal.map((item) => item.id_kelas_kuliah) }, ...BELUM_DISENTUH },
         });
         await tx.kelas_kuliah_jadwal.createMany({
            data: jadwal.flatMap(({ tanggal, jumlah_pertemuan, ...item }) =>
               Array.from({ length: jumlah_pertemuan }, (_, index) => ({
                  ...item,
                  id_periode,
                  sesi: index + 1,
                  tanggal: tanggalPertemuan(tanggal, index + 1),
                  status_jadwal: "TERJADWAL" as const,
                  ...jejak,
               })),
            ),
            skipDuplicates: true,
         });
      },
      { timeout: BATAS_TRANSAKSI_MS },
   );
};
