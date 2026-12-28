import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { daftarJadwal, tentukanTahap } from "../aturan";
import { periodePembanding, potongTop, susunProses, type Item, type KodeProses } from "../bantu";
import { getLingkup, scopeSql, scopeWhere, type Lingkup, type QueryLingkup } from "../lingkup";
import { getAntrianRepository, getBerjalanRepository } from "../repository";
import { pendaftarProsesSql } from "./statistik-sql";

const TIDAK_DIISI = "Tidak diisi";
const LABEL_SUMBER = [
   { kode: "PORTAL", label: "Portal PMB" },
   { kode: "ADMIN", label: "Didaftarkan Admin PMB" },
   { kode: "IMPORT", label: "Import Excel" },
   { kode: "LAINNYA", label: "Sumber Lainnya" },
] as const;

type Baris = { label: string; jumlah: number };

const hitungProses = async (prisma: PrismaClient, lingkup: Lingkup) => {
   const [row] = await prisma.$queryRaw<Record<KodeProses, number>[]>(
      Prisma.sql`SELECT COUNT(*) FILTER (WHERE f.peminat)::int AS peminat,
         COUNT(*) FILTER (WHERE f.pendaftar)::int AS pendaftar,
         COUNT(*) FILTER (WHERE f.biodata)::int AS biodata,
         COUNT(*) FILTER (WHERE f.finalisasi)::int AS finalisasi,
         COUNT(*) FILTER (WHERE f.seleksi)::int AS seleksi,
         COUNT(*) FILTER (WHERE f.lulus)::int AS lulus,
         COUNT(*) FILTER (WHERE f.daftar_ulang)::int AS daftar_ulang,
         COUNT(*) FILTER (WHERE f.nim)::int AS nim
      FROM (${pendaftarProsesSql(lingkup)}) f`,
   );
   return susunProses(row);
};

/** Pembanding: periode akademik sama tahun lalu, filter gelombang/jalur sama; null bila tak punya periode pendaftaran. */
const getPembanding = async (prisma: PrismaClient, lingkup: Lingkup, query: Record<string, unknown>, hariIni: string) => {
   const { id_gelombang, id_jalur_pendaftaran } = query as QueryLingkup;
   const lingkupLalu = await getLingkup(
      prisma,
      { id_gelombang, id_jalur_pendaftaran, id_periode: periodePembanding(lingkup.id_periode) },
      hariIni,
   );
   if (!lingkupLalu || lingkupLalu.id_periode_pendaftaran.length === 0) return null;
   return { id_periode: lingkupLalu.id_periode, label: lingkupLalu.label, langkah: await hitungProses(prisma, lingkupLalu) };
};

/** Donut/bar: basis Pendaftar (`scopeSql`); `label` = ekspresi SELECT, `gabung` = join tambahan, `kelompok` = GROUP BY, `urut` = ORDER BY. Raw SQL: lihat catatan di `statistik-sql.ts`. */
const hitungKategori = (
   prisma: PrismaClient,
   lingkup: Lingkup,
   label: Prisma.Sql,
   gabung: Prisma.Sql,
   urut: Prisma.Sql,
   kelompok: Prisma.Sql,
) =>
   prisma.$queryRaw<Baris[]>(
      Prisma.sql`SELECT ${label} AS label, COUNT(*)::int AS jumlah
      FROM pendaftar p
      JOIN periode_pendaftaran pp ON pp.id = p.id_periode_pendaftaran
      ${gabung}
      WHERE ${scopeSql(lingkup)}
      GROUP BY ${kelompok}
      ORDER BY ${urut}`,
   );

const JOIN_PENDIDIKAN = Prisma.sql`LEFT JOIN pendidikan_pendaftar pd ON pd.id_pendaftar = p.id`;

export const getStatistik = async (prisma: PrismaClient, lingkup: Lingkup, query: Record<string, unknown>, hariIni: string) => {
   const [
      berjalan,
      antrian,
      utama,
      pembanding,
      sumber,
      jalur,
      jenisPendaftaran,
      sistemKuliah,
      jenisKelamin,
      jenisPendidikan,
      tahunLulus,
      pendidikanAsal,
      prodiAsal,
      ptAsal,
   ] = await Promise.all([
      getBerjalanRepository(prisma, lingkup, hariIni),
      getAntrianRepository(prisma, lingkup),
      hitungProses(prisma, lingkup),
      getPembanding(prisma, lingkup, query, hariIni),
      prisma.pendaftar.groupBy({ by: ["sumber"], where: scopeWhere(lingkup), _count: { _all: true } }),
      hitungKategori(
         prisma,
         lingkup,
         Prisma.sql`COALESCE(j.nama, ${TIDAK_DIISI})`,
         Prisma.sql`LEFT JOIN jalur_pendaftaran j ON j.id = pp.id_jalur_pendaftaran`,
         Prisma.sql`jumlah DESC, label`,
         Prisma.sql`j.id, j.nama`,
      ),
      hitungKategori(
         prisma,
         lingkup,
         Prisma.sql`COALESCE(jn.nama, ${TIDAK_DIISI})`,
         Prisma.sql`LEFT JOIN jalur_pendaftaran j ON j.id = pp.id_jalur_pendaftaran
               LEFT JOIN jenis_pendaftaran jn ON jn.id = j.id_jenis_pendaftaran`,
         Prisma.sql`jumlah DESC, label`,
         Prisma.sql`jn.id, jn.nama`,
      ),
      hitungKategori(
         prisma,
         lingkup,
         Prisma.sql`COALESCE(sk.nama, ${TIDAK_DIISI})`,
         Prisma.sql`LEFT JOIN sistem_kuliah sk ON sk.id = pp.id_sistem_kuliah`,
         Prisma.sql`jumlah DESC, label`,
         Prisma.sql`sk.id, sk.nama`,
      ),
      hitungKategori(
         prisma,
         lingkup,
         Prisma.sql`CASE p.jenis_kelamin WHEN 'L' THEN 'Laki-laki' WHEN 'P' THEN 'Perempuan' ELSE ${TIDAK_DIISI} END`,
         Prisma.empty,
         Prisma.sql`jumlah DESC, label`,
         Prisma.sql`p.jenis_kelamin`,
      ),
      hitungKategori(
         prisma,
         lingkup,
         Prisma.sql`COALESCE(ji.nama, ${TIDAK_DIISI})`,
         Prisma.sql`${JOIN_PENDIDIKAN} LEFT JOIN jenis_institusi ji ON ji.id = pd.id_jenis_institusi`,
         Prisma.sql`jumlah DESC, label`,
         Prisma.sql`ji.id, ji.nama`,
      ),
      hitungKategori(
         prisma,
         lingkup,
         Prisma.sql`COALESCE(pd.tahun_lulus::int::text, ${TIDAK_DIISI})`,
         JOIN_PENDIDIKAN,
         Prisma.sql`(pd.tahun_lulus IS NULL), pd.tahun_lulus DESC`,
         Prisma.sql`pd.tahun_lulus`,
      ),
      hitungKategori(
         prisma,
         lingkup,
         Prisma.sql`COALESCE(jp.nama, ${TIDAK_DIISI})`,
         Prisma.sql`${JOIN_PENDIDIKAN} LEFT JOIN jenjang_pend jp ON jp.id = pd.id_jenjang_pend`,
         Prisma.sql`(jp.id IS NULL), jp.id`,
         Prisma.sql`jp.id, jp.nama`,
      ),
      prisma.$queryRaw<Baris[]>(
         // `all_prodi` berisi satu baris per prodi tiap PT; kelompokkan per jenjang + nama ternormalisasi agar prodi sejenis menyatu.
         Prisma.sql`SELECT CASE WHEN ap.nama_jenjang_pendidikan IS NULL THEN COALESCE(MIN(ap.nama_program_studi), '-')
                  ELSE ap.nama_jenjang_pendidikan || ' - ' || COALESCE(MIN(ap.nama_program_studi), '-') END AS label,
               COUNT(*)::int AS jumlah
            FROM pendaftar p
            JOIN pendidikan_pendaftar pd ON pd.id_pendaftar = p.id
            JOIN all_prodi ap ON ap.id_prodi = pd.id_all_prodi
            WHERE ${scopeSql(lingkup)}
            GROUP BY ap.nama_jenjang_pendidikan, lower(trim(ap.nama_program_studi))`,
      ),
      prisma.$queryRaw<Baris[]>(
         Prisma.sql`SELECT COALESCE(pt.nama, '-') AS label, COUNT(*)::int AS jumlah
            FROM pendaftar p
            JOIN pendidikan_pendaftar pd ON pd.id_pendaftar = p.id
            JOIN all_pt pt ON pt.id = pd.id_all_pt
            WHERE ${scopeSql(lingkup)}
            GROUP BY pt.id, pt.nama`,
      ),
   ]);

   const jumlahSumber = new Map(sumber.map((row) => [row.sumber, row._count._all]));

   return {
      lingkup: { id_periode: lingkup.id_periode, label: lingkup.label },
      berjalan: berjalan
         ? {
              id_periode_pendaftaran: berjalan.id,
              label: berjalan.label,
              tahap: tentukanTahap(berjalan.jadwal, hariIni),
              jadwal: daftarJadwal(berjalan.jadwal),
           }
         : null,
      antrian: {
         perlu_verifikasi: antrian.perlu_verifikasi,
         menunggu_perbaikan: antrian.menunggu_perbaikan,
         foto_menunggu: antrian.foto_menunggu,
         daftar_ulang_belum_lunas: antrian.daftar_ulang_belum_lunas,
      },
      proses: { utama: { label: lingkup.label, langkah: utama }, pembanding },
      sumber: LABEL_SUMBER.map(({ kode, label }): Item => ({ label, jumlah: jumlahSumber.get(kode) ?? 0 })),
      jalur,
      jenis_pendaftaran: jenisPendaftaran,
      sistem_kuliah: sistemKuliah,
      jenis_kelamin: jenisKelamin,
      jenis_pendidikan: jenisPendidikan,
      tahun_lulus: tahunLulus,
      pendidikan_asal: pendidikanAsal,
      prodi_asal: potongTop(prodiAsal, 10),
      pt_asal: potongTop(ptAsal, 10),
   };
};
