import { Prisma, type PrismaClient } from "../../../../generated/prisma/client";
import { rentangPeriode, type JenisStatus } from "../mahasiswa/aturan";

export type FilterRekap = { id_fakultas?: string; id_program_studi?: string; angkatan?: number };

export type BarisRekap = {
   id_prodi: string;
   kode_prodi: string;
   nama_prodi: string;
   id_fakultas: string;
   kode_fakultas: string;
   singkatan_fakultas: string;
   nama_fakultas: string;
   angkatan: number;
   status_jenis: JenisStatus | null;
   status_kode: string | null;
   status_nama: string | null;
   jumlah: number;
};

/** SQL langsung karena status keluar berada di lulus_do, sedangkan groupBy Prisma tidak menjangkau relasi. */
export const getRekapRepository = (prisma: PrismaClient, filter: FilterRekap) => {
   const syarat = [Prisma.sql`TRUE`];

   if (filter.id_fakultas) syarat.push(Prisma.sql`p.id_fakultas = ${filter.id_fakultas}::uuid`);
   if (filter.id_program_studi) syarat.push(Prisma.sql`r.id_prodi = ${filter.id_program_studi}::uuid`);
   if (filter.angkatan) {
      const { gte, lte } = rentangPeriode(filter.angkatan);
      syarat.push(Prisma.sql`r.id_periode_masuk BETWEEN ${gte} AND ${lte}`);
   }

   return prisma.$queryRaw<BarisRekap[]>(Prisma.sql`
      SELECT
         p.id::text AS id_prodi, p.kode AS kode_prodi, p.nama AS nama_prodi,
         f.id::text AS id_fakultas, f.kode AS kode_fakultas, f.nama_singkat AS singkatan_fakultas, f.nama AS nama_fakultas,
         floor(r.id_periode_masuk / 10)::int AS angkatan,
         CASE WHEN l.id IS NOT NULL THEN 'JENIS_KELUAR' WHEN s.id IS NOT NULL THEN 'STATUS_MAHASISWA' END AS status_jenis,
         CASE WHEN l.id IS NOT NULL THEN j.id ELSE s.id END AS status_kode,
         CASE WHEN l.id IS NOT NULL THEN j.nama ELSE s.nama END AS status_nama,
         count(*)::int AS jumlah
      FROM riwayat_pendidikan r
      JOIN program_studi p ON p.id = r.id_prodi
      JOIN fakultas f ON f.id = p.id_fakultas
      LEFT JOIN lulus_do l ON l.id_riwayat_pendidikan = r.id
      LEFT JOIN jenis_keluar j ON j.id = l.id_jenis_keluar
      LEFT JOIN status_mahasiswa s ON s.id = r.id_status_mahasiswa
      WHERE ${Prisma.join(syarat, " AND ")}
      GROUP BY 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11
      ORDER BY kode_prodi, angkatan, status_jenis, status_kode
   `);
};
