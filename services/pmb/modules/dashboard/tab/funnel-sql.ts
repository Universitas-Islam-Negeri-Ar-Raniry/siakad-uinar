import { Prisma } from "../../../../../generated/prisma/client";
import { statusVerifikasiSql } from "../../pendaftar/repository";
import { scopeSql, type Lingkup } from "../lingkup";

/**
 * Satu baris per pendaftar dalam lingkup dengan penanda tiap langkah funnel (boolean) + bulan daftar + jalur.
 * Dipakai tab funnel dan funnel-bulanan agar definisi langkah sama persis.
 */
export const pendaftarFunnelSql = (lingkup: Lingkup) => {
   const scope = scopeSql(lingkup);
   return Prisma.sql`SELECT p.id,
         to_char(p.tanggal_daftar, 'YYYY-MM') AS bulan,
         pp.id_jalur_pendaftaran AS id_jalur,
         (p.finalisasi_data = 'IYA') AS finalisasi,
         (s.status = 'TERVERIFIKASI') AS terverifikasi,
         EXISTS (SELECT 1 FROM nilai_seleksi_pendaftar n WHERE n.id_pendaftar = p.id AND n.hadir = 'IYA') AS hadir,
         EXISTS (SELECT 1 FROM pilihan_prodi_pendaftar pl WHERE pl.id_pendaftar = p.id AND pl.status_lulus = 'DITERIMA') AS diterima,
         (d.id IS NOT NULL) AS daftar_ulang,
         (d.lunas_pada IS NOT NULL) AS lunas,
         (d.nim IS NOT NULL) AS nim
      FROM pendaftar p
      JOIN periode_pendaftaran pp ON pp.id = p.id_periode_pendaftaran
      JOIN (${statusVerifikasiSql(scope)}) s ON s.id = p.id
      LEFT JOIN daftar_ulang_pendaftar d ON d.id_pendaftar = p.id
      WHERE ${scope}`;
};
