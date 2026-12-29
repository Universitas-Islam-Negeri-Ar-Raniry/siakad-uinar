import type { PrismaClient } from "../../../../generated/prisma/client";
import { ID_LULUS, prodiWhere, tanpaStatusWhere, type Lingkup } from "./repository";

/** Kecamatan, Kab/kota, Propinsi, Nasional, Internasional. Tingkat Sekolah, Regional, dan Lainnya tidak dihitung. */
const ID_TINGKAT_PRESTASI = [2, 3, 4, 5, 6];

export const getProdiMahasiswa = (prisma: PrismaClient, lingkup: Lingkup) =>
   prisma.program_studi.findMany({
      where: prodiWhere(lingkup),
      select: { id: true, nama: true, nama_singkat: true, tingkat_pend: { select: { jenjang: true, keterangan: true, max_studi: true } } },
   });

/** AKM diambil per mahasiswa karena `groupBy` tidak bisa memakai prodi, yang berada di relasi `riwayat_pendidikan`. */
export async function getDataMahasiswa(prisma: PrismaClient, lingkup: Lingkup) {
   const [akm, tanpaStatus, lulus] = await Promise.all([
      prisma.status_semester.findMany({
         where: { id_semester: lingkup.id_periode, riwayat_pendidikan: { program_studi: prodiWhere(lingkup) } },
         select: {
            id_status_mahasiswa: true,
            ips: true,
            ipk: true,
            riwayat_pendidikan: { select: { id_prodi: true, id_periode_masuk: true } },
         },
      }),
      prisma.riwayat_pendidikan.groupBy({
         by: ["id_prodi", "id_periode_masuk"],
         where: tanpaStatusWhere(lingkup),
         _count: { _all: true },
      }),
      prisma.riwayat_pendidikan.groupBy({
         by: ["id_prodi"],
         where: {
            program_studi: prodiWhere(lingkup),
            lulus_do: { is: { id_jenis_keluar: ID_LULUS, id_periode_keluar: lingkup.id_periode } },
         },
         _count: { _all: true },
      }),
   ]);
   return { akm, tanpaStatus, lulus };
}

/** Semua yang keluar pada periode ini kecuali Lulus. */
export async function getMutasi(prisma: PrismaClient, lingkup: Lingkup) {
   const [jenis, keluar] = await Promise.all([
      prisma.jenis_keluar.findMany({ where: { id: { not: ID_LULUS } }, select: { id: true, nama: true }, orderBy: { id: "asc" } }),
      prisma.lulus_do.findMany({
         where: {
            id_periode_keluar: lingkup.id_periode,
            id_jenis_keluar: { not: ID_LULUS },
            riwayat_pendidikan: { program_studi: prodiWhere(lingkup) },
         },
         select: { id_jenis_keluar: true, riwayat_pendidikan: { select: { id_prodi: true } } },
      }),
   ]);
   return { jenis, keluar };
}

export const getPrestasi = (prisma: PrismaClient, lingkup: Lingkup) =>
   prisma.aktivitas_prestasi.findMany({
      where: {
         id_periode: lingkup.id_periode,
         valid: "VALID",
         id_tingkat_prestasi: { in: ID_TINGKAT_PRESTASI },
         riwayat_pendidikan: { program_studi: prodiWhere(lingkup) },
      },
      select: { id_riwayat_pendidikan: true, id_tingkat_prestasi: true, riwayat_pendidikan: { select: { id_prodi: true } } },
   });
