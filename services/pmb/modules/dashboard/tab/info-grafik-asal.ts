import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { kelompokkanAsal, normalQueryAsal } from "../bantu";
import type { Lingkup } from "../lingkup";
import { scopePeminatSql } from "./statistik-sql";

type Opsi = { id: string; nama: string };

/**
 * Top-N asal peminat per prodi pilihan 1. Provinsi/kab-kota dari domisili (`pendaftar.id_wilayah`), sekolah dari
 * `pendidikan_pendaftar.id_sekolah` (wilayah sekolah = `sekolah.id_kecamatan`). Asal tak diketahui = "Lain-lain",
 * ikut diperingkat hanya bila provinsi tidak difilter. Opsi provinsi/kab-kota = wilayah yang punya peminat di lingkup.
 * Raw SQL: lihat catatan di `statistik-sql.ts`.
 */
export const getInfoGrafikAsal = async (prisma: PrismaClient, lingkup: Lingkup, query: Record<string, unknown>) => {
   const { jenis, jumlah, id_provinsi, id_kab_kota } = normalQueryAsal(query);

   const dariSekolah = jenis === "sekolah";
   const sumberSql = dariSekolah
      ? Prisma.sql`LEFT JOIN pendidikan_pendaftar pp ON pp.id_pendaftar = p.id
         LEFT JOIN sekolah s ON s.id = pp.id_sekolah
         LEFT JOIN wilayah kec ON kec.id = s.id_kecamatan`
      : Prisma.sql`LEFT JOIN wilayah kec ON kec.id = p.id_wilayah`;
   const rantaiSql = Prisma.sql`${sumberSql}
      LEFT JOIN wilayah kab ON kab.id = kec.id_induk_wilayah
      LEFT JOIN wilayah prov ON prov.id = kab.id_induk_wilayah`;

   const idSql = jenis === "provinsi" ? Prisma.sql`prov.id` : jenis === "kab_kota" ? Prisma.sql`kab.id` : Prisma.sql`s.id`;
   const namaSql =
      jenis === "provinsi"
         ? Prisma.sql`prov.nama`
         : jenis === "kab_kota"
           ? Prisma.sql`kab.nama`
           : Prisma.sql`CASE WHEN s.nama IS NOT NULL AND kab.nama IS NOT NULL THEN s.nama || ' (' || kab.nama || ')' ELSE s.nama END`;

   const filterSql = Prisma.sql`${id_provinsi ? Prisma.sql`AND prov.id = ${id_provinsi}` : Prisma.empty}
      ${id_kab_kota ? Prisma.sql`AND kab.id = ${id_kab_kota}` : Prisma.empty}`;

   const [rows, opsi_provinsi, opsi_kab_kota] = await Promise.all([
      prisma.$queryRaw<{ id_prodi: string; label: string; jumlah: number }[]>(Prisma.sql`WITH dasar AS (
            SELECT pl1.id_program_studi AS id_prodi, (${idSql})::text AS id_asal, COALESCE(${namaSql}, 'Lain-lain') AS label
            FROM pendaftar p
            JOIN pilihan_prodi_pendaftar pl1 ON pl1.id_pendaftar = p.id AND pl1.pilihan_ke = 1
            ${rantaiSql}
            WHERE ${scopePeminatSql(lingkup)} ${filterSql}
         ), hitung AS (
            SELECT id_prodi, id_asal, label, COUNT(*)::int AS jumlah FROM dasar GROUP BY id_prodi, id_asal, label
         ), urut AS (
            SELECT id_prodi, label, jumlah, ROW_NUMBER() OVER (PARTITION BY id_prodi ORDER BY jumlah DESC, label, id_asal) AS no
            FROM hitung
         )
         SELECT id_prodi, label, jumlah FROM urut WHERE no <= ${jumlah}
         ORDER BY id_prodi, jumlah DESC, label`),
      prisma.$queryRaw<Opsi[]>(Prisma.sql`SELECT DISTINCT prov.id, prov.nama
         FROM pendaftar p ${rantaiSql}
         WHERE ${scopePeminatSql(lingkup)} AND prov.nama IS NOT NULL
         ORDER BY prov.nama`),
      id_provinsi
         ? prisma.$queryRaw<Opsi[]>(Prisma.sql`SELECT DISTINCT kab.id, kab.nama
            FROM pendaftar p ${rantaiSql}
            WHERE ${scopePeminatSql(lingkup)} AND kab.nama IS NOT NULL AND kab.id_induk_wilayah = ${id_provinsi}
            ORDER BY kab.nama`)
         : Promise.resolve([] as Opsi[]),
   ]);

   return { asal: kelompokkanAsal(rows), opsi_provinsi, opsi_kab_kota };
};
