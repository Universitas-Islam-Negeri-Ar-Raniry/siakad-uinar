import { Prisma } from "../../../../../generated/prisma/client";
import type { Lingkup } from "../lingkup";

/**
 * Raw SQL di dashboard dipakai hanya bila groupBy/aggregate Prisma tidak memadai: mengelompokkan kolom tabel relasi atau
 * ekspresi, hitungan bersyarat (FILTER), COUNT DISTINCT, dan window function. Alternatifnya memuat semua pendaftar ke
 * memori. Nilai dinamis dikirim sebagai parameter; `Prisma.raw` hanya menerima teks dari whitelist di kode.
 * Hitungan dan daftar biasa memakai Prisma Query API dengan `scopeWhere`.
 */

/** Lingkup Peminat: semua pendaftar di periode pendaftaran lingkup, termasuk `aktif = 'TIDAK'`. */
export const scopePeminatSql = (lingkup: Lingkup): Prisma.Sql =>
   Prisma.sql`p.id_periode_pendaftaran = ANY(${lingkup.id_periode_pendaftaran}::uuid[])`;

/**
 * Definisi "Pendaftar" (alias tabel `p`): aktif dan sudah membayar formulir.
 * Satu-satunya titik definisi (bersama `SYARAT_PENDAFTAR`); semua langkah proses ikut berubah.
 */
export const syaratPendaftarSql = (): Prisma.Sql => Prisma.sql`p.aktif = 'IYA' AND p.status_bayar_formulir = 'IYA'`;

/** Bentuk Prisma Query API dari `syaratPendaftarSql`; keduanya harus diubah bersamaan. */
export const SYARAT_PENDAFTAR = { aktif: "IYA", status_bayar_formulir: "IYA" } as const satisfies Prisma.pendaftarWhereInput;

/**
 * Satu baris per akun pendaftar dalam lingkup dengan penanda tiap langkah proses (boolean) + `tanggal_daftar` (YYYY-MM-DD).
 * `peminat` = belum menjadi pendaftar (belum bayar formulir atau nonaktif), sehingga peminat + pendaftar = total akun.
 * Langkah setelah `pendaftar` hanya true bila `pendaftar` true.
 */
export const pendaftarProsesSql = (lingkup: Lingkup): Prisma.Sql => {
   const pendaftar = syaratPendaftarSql();
   return Prisma.sql`SELECT p.id,
         to_char(p.tanggal_daftar, 'YYYY-MM-DD') AS tanggal_daftar,
         NOT (${pendaftar}) AS peminat,
         (${pendaftar}) AS pendaftar,
         (${pendaftar} AND EXISTS (SELECT 1 FROM pendidikan_pendaftar pd WHERE pd.id_pendaftar = p.id) AND (
            EXISTS (SELECT 1 FROM ayah_pendaftar a WHERE a.id_pendaftar = p.id)
            OR EXISTS (SELECT 1 FROM ibu_pendaftar i WHERE i.id_pendaftar = p.id)
            OR EXISTS (SELECT 1 FROM wali_pendaftar w WHERE w.id_pendaftar = p.id)
         )) AS biodata,
         (${pendaftar} AND p.finalisasi_data = 'IYA') AS finalisasi,
         (${pendaftar} AND EXISTS (SELECT 1 FROM nilai_seleksi_pendaftar n WHERE n.id_pendaftar = p.id AND n.hadir = 'IYA')) AS seleksi,
         (${pendaftar} AND EXISTS (SELECT 1 FROM pilihan_prodi_pendaftar pl WHERE pl.id_pendaftar = p.id AND pl.status_lulus = 'DITERIMA')) AS lulus,
         (${pendaftar} AND EXISTS (SELECT 1 FROM daftar_ulang_pendaftar d WHERE d.id_pendaftar = p.id AND d.lunas_pada IS NOT NULL)) AS daftar_ulang,
         (${pendaftar} AND EXISTS (SELECT 1 FROM daftar_ulang_pendaftar d WHERE d.id_pendaftar = p.id AND d.nim IS NOT NULL)) AS nim
      FROM pendaftar p
      WHERE ${scopePeminatSql(lingkup)}`;
};
