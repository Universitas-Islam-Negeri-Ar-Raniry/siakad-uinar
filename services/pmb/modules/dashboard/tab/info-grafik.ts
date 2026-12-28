import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { periodePembanding } from "../bantu";
import type { Lingkup } from "../lingkup";
import { scopePeminatSql, syaratPendaftarSql } from "./statistik-sql";

type Angka = { peminat: number; pendaftar: number; lulus: number; daftar_ulang: number; mahasiswa: number };

export type InfoGrafik = {
   pembanding: { id_periode: number; label: string };
   prodi: ({ id: string; nama: string; id_fakultas: string; fakultas: string; mahasiswa_lalu: number } & Angka)[];
   tanpa_pilihan: Angka;
};

/**
 * Angka per program studi, tiap orang ditempatkan di prodi pilihan 1-nya (nama "<jenjang> <prodi>", mis. "S1 Psikologi").
 * Lulus dihitung dari status diterima di prodi mana pun. Prodi tampil bila dibuka di lingkup, dipilih sebagai pilihan 1, atau punya mahasiswa masuk di periode pembanding.
 * Peminat = belum bayar formulir/nonaktif, pendaftar = sudah bayar (tidak saling tumpang). Akun tanpa pilihan 1 dikembalikan di `tanpa_pilihan`. Pembanding: mahasiswa masuk periode lalu (`riwayat_pendidikan`).
 * Raw SQL: lihat catatan di `statistik-sql.ts`.
 */
export const getInfoGrafik = async (prisma: PrismaClient, lingkup: Lingkup): Promise<InfoGrafik> => {
   const pendaftar = syaratPendaftarSql();
   const idPembanding = periodePembanding(lingkup.id_periode);

   const orangSql = Prisma.sql`orang AS (
      SELECT p.id,
         pl1.id_program_studi AS id_prodi,
         NOT (${pendaftar}) AS peminat,
         (${pendaftar}) AS pendaftar,
         (${pendaftar} AND EXISTS (SELECT 1 FROM pilihan_prodi_pendaftar pl WHERE pl.id_pendaftar = p.id AND pl.status_lulus = 'DITERIMA')) AS lulus,
         (${pendaftar} AND EXISTS (SELECT 1 FROM pilihan_prodi_pendaftar pl WHERE pl.id_pendaftar = p.id AND pl.status_lulus = 'DITERIMA')
            AND EXISTS (SELECT 1 FROM daftar_ulang_pendaftar d WHERE d.id_pendaftar = p.id AND d.lunas_pada IS NOT NULL)) AS daftar_ulang,
         (${pendaftar} AND EXISTS (SELECT 1 FROM pilihan_prodi_pendaftar pl WHERE pl.id_pendaftar = p.id AND pl.status_lulus = 'DITERIMA')
            AND EXISTS (SELECT 1 FROM daftar_ulang_pendaftar d WHERE d.id_pendaftar = p.id AND d.nim IS NOT NULL)) AS mahasiswa
      FROM pendaftar p
      LEFT JOIN pilihan_prodi_pendaftar pl1 ON pl1.id_pendaftar = p.id AND pl1.pilihan_ke = 1
      WHERE ${scopePeminatSql(lingkup)}
   )`;

   const [prodi, lalu, [tanpa], periode] = await Promise.all([
      prisma.$queryRaw<({ id: string; nama: string; id_fakultas: string; fakultas: string } & Angka)[]>(Prisma.sql`WITH ${orangSql},
         prodi_lingkup AS (
            SELECT psp.id_program_studi AS id FROM program_studi_pendaftaran psp
            WHERE psp.id_periode_pendaftaran = ANY(${lingkup.id_periode_pendaftaran}::uuid[])
            UNION
            SELECT id_prodi FROM orang WHERE id_prodi IS NOT NULL
            UNION
            SELECT id_prodi FROM riwayat_pendidikan WHERE id_periode_masuk = ${idPembanding}::numeric AND id_prodi IS NOT NULL
         )
         SELECT ps.id AS id,
            CONCAT_WS(' ', tp.jenjang, ps.nama) AS nama,
            ps.id_fakultas AS id_fakultas,
            f.nama AS fakultas,
            COUNT(o.id) FILTER (WHERE o.peminat)::int AS peminat,
            COUNT(o.id) FILTER (WHERE o.pendaftar)::int AS pendaftar,
            COUNT(o.id) FILTER (WHERE o.lulus)::int AS lulus,
            COUNT(o.id) FILTER (WHERE o.daftar_ulang)::int AS daftar_ulang,
            COUNT(o.id) FILTER (WHERE o.mahasiswa)::int AS mahasiswa
         FROM prodi_lingkup pr
         JOIN program_studi ps ON ps.id = pr.id
         JOIN fakultas f ON f.id = ps.id_fakultas
         LEFT JOIN tingkat_pend tp ON tp.id = ps.id_jenjang_pend
         LEFT JOIN orang o ON o.id_prodi = ps.id
         GROUP BY ps.id, ps.nama, ps.id_fakultas, f.nama, tp.jenjang
         ORDER BY f.nama, nama`),
      prisma.riwayat_pendidikan.groupBy({ by: ["id_prodi"], where: { id_periode_masuk: idPembanding }, _count: { _all: true } }),
      prisma.$queryRaw<Angka[]>(Prisma.sql`WITH ${orangSql}
         SELECT COUNT(*) FILTER (WHERE peminat)::int AS peminat,
            COUNT(*) FILTER (WHERE pendaftar)::int AS pendaftar,
            COUNT(*) FILTER (WHERE lulus)::int AS lulus,
            COUNT(*) FILTER (WHERE daftar_ulang)::int AS daftar_ulang,
            COUNT(*) FILTER (WHERE mahasiswa)::int AS mahasiswa
         FROM orang WHERE id_prodi IS NULL`),
      prisma.periode.findUnique({ where: { id_periode: idPembanding }, select: { nama: true } }),
   ]);

   const jumlahLalu = new Map(lalu.map((r) => [r.id_prodi, r._count._all]));

   return {
      pembanding: { id_periode: idPembanding, label: periode?.nama || String(idPembanding) },
      prodi: prodi.map((r) => ({ ...r, mahasiswa_lalu: jumlahLalu.get(r.id) ?? 0 })),
      tanpa_pilihan: tanpa ?? { peminat: 0, pendaftar: 0, lulus: 0, daftar_ulang: 0, mahasiswa: 0 },
   };
};
