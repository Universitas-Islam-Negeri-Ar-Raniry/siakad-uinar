import type { PrismaClient } from "../../../../generated/prisma/client";
import { kunciMatakuliah, type KelasBaru, type ReferensiKelas } from "./kelas-kuliah";

/** Tidak tersedia di Sevima; nilainya sama dengan sinkron kelas di layanan akademik. */
const NILAI_BAWAAN = { jumlah_pertemuan: 16, id_lingkup_kelas: 1, id_mode_kelas: "M", terisi: 0 };
const METODE_PEMBELAJARAN = "Dosen Tunggal";
/** Batas bawaan Prisma 5 detik terlampaui saat menyimpan satu halaman di database produksi. */
const BATAS_TRANSAKSI_MS = 60_000;

/** Semua periode SIAKAD, dimulai dari yang terbaru. */
export const getDaftarPeriodeRepository = async (prisma: PrismaClient) => {
   const periode = await prisma.periode.findMany({ select: { id_periode: true }, orderBy: { id_periode: "desc" } });

   return periode.map((item) => Number(item.id_periode));
};

export const getReferensiKelasRepository = async (prisma: PrismaClient): Promise<ReferensiKelas> => {
   const [matakuliah, prodi, sistemKuliah, metode] = await Promise.all([
      prisma.matakuliah_kurikulum.findMany({
         select: {
            id_program_studi: true,
            id_matakuliah: true,
            id_kurikulum_prodi: true,
            program_studi: { select: { kode: true } },
            matakuliah: { select: { kode: true } },
            kurikulum_prodi: { select: { id_tahun_kurikulum: true, tahun_kurikulum: { select: { tahun: true } } } },
         },
         // Tahun yang punya dua periode memakai periode ganjil, sama seperti sinkron kurikulum prodi.
         orderBy: { kurikulum_prodi: { tahun_kurikulum: { id_periode: "desc" } } },
      }),
      prisma.program_studi.findMany({ select: { id: true, kode: true } }),
      prisma.sistem_kuliah.findMany({ select: { id: true, nama: true } }),
      prisma.metode_pembelajaran.findFirst({ where: { nama: METODE_PEMBELAJARAN }, select: { id: true } }),
   ]);

   if (!metode) throw new Error(`Metode pembelajaran "${METODE_PEMBELAJARAN}" belum ada di SIAKAD`);

   return {
      matakuliah: new Map(
         matakuliah.map(({ program_studi, matakuliah: { kode }, kurikulum_prodi, ...item }) => [
            kunciMatakuliah(program_studi.kode, Number(kurikulum_prodi.tahun_kurikulum.tahun), kode.trim()),
            { ...item, id_tahun_kurikulum: kurikulum_prodi.id_tahun_kurikulum },
         ]),
      ),
      prodi: new Map(prodi.map((item) => [item.kode, item.id])),
      sistemKuliah: new Map(sistemKuliah.map((item) => [item.nama, item.id])),
      id_metode_pembelajaran: metode.id,
   };
};

/** ID Sevima yang kelasnya sudah ada di SIAKAD. */
export const getKelasTersimpanRepository = async (prisma: PrismaClient, id_sevima: string[]) => {
   const kelas = await prisma.kelas_kuliah.findMany({ where: { id_sevima: { in: id_sevima } }, select: { id_sevima: true } });

   return new Set(kelas.map((item) => item.id_sevima));
};

/**
 * Menambah kelas beserta dosen pengajar dan sebaran prodinya; mengembalikan ID Sevima kelas yang tersimpan.
 * Kelas yang prodi, mata kuliah, periode, kurikulum, dan namanya sudah dipakai kelas lain tidak ditambahkan.
 */
export const tambahKelasRepository = async (
   prisma: PrismaClient,
   daftar: KelasBaru[],
   id_metode_pembelajaran: string,
   username: string | null,
) => {
   if (daftar.length === 0) return new Set<string>();

   const jejak = { create_at: new Date(), user_modified: username };
   const menurutSevima = new Map(daftar.map((item) => [item.kelas.id_sevima, item]));

   return await prisma.$transaction(
      async (tx) => {
         const kelas = await tx.kelas_kuliah.createManyAndReturn({
            data: daftar.map((item) => ({ ...item.kelas, ...NILAI_BAWAAN, ...jejak })),
            skipDuplicates: true,
            select: { id: true, id_sevima: true },
         });
         const tersimpan = kelas.flatMap(({ id, id_sevima }) => {
            const asal = menurutSevima.get(id_sevima ?? "");
            return asal ? [{ id, asal }] : [];
         });

         await tx.kelas_kuliah_dosen_pengajar.createMany({
            data: tersimpan.flatMap(({ id, asal }) =>
               asal.dosen.map(({ nip, nama }) => ({
                  id_kelas_kuliah: id,
                  id_metode_pembelajaran,
                  nip_dosen_pengajar: nip,
                  nama_dosen_pengajar: nama,
                  status: "UTAMA" as const,
                  ...jejak,
               })),
            ),
         });
         await tx.sebaran_kelas.createMany({
            data: tersimpan.flatMap(({ id, asal }) =>
               asal.id_prodi_sebaran.map((id_program_studi) => ({ id_kelas_kuliah: id, id_program_studi, ...jejak })),
            ),
         });

         return new Set(tersimpan.map(({ asal }) => asal.kelas.id_sevima));
      },
      { timeout: BATAS_TRANSAKSI_MS },
   );
};
