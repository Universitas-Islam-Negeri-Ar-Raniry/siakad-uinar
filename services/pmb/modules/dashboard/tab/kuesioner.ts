import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import type { Item } from "../bantu";
import type { Lingkup } from "../lingkup";
import { scopeSql, scopeWhere } from "../lingkup";

const MAKS_TEKS = 20;

/** Kuesioner yang terpasang di periode pendaftaran lingkup: sebaran pilihan jawaban dan teks bebas terbaru. Raw SQL: lihat catatan di `statistik-sql.ts`. */
export const getKuesioner = async (prisma: PrismaClient, lingkup: Lingkup) => {
   const scope = scopeSql(lingkup);
   const periode = Prisma.sql`ANY(${lingkup.id_periode_pendaftaran}::uuid[])`;

   const [responden, soal, pilihan, teks] = await Promise.all([
      prisma.pendaftar.count({ where: { ...scopeWhere(lingkup), jawaban_kuesioner_pendaftar: { some: {} } } }),
      prisma.kuesioner_pmb.findMany({
         where: { kuesioner_pendaftaran: { some: { id_periode_pendaftaran: { in: lingkup.id_periode_pendaftaran } } } },
         orderBy: { kode: "asc" },
         select: { id: true, pertanyaan: true, jenis_pertanyaan: true },
      }),
      prisma.$queryRaw<{ id_kuesioner: string; label: string; jumlah: number }[]>(
         Prisma.sql`SELECT pj.id_kuesioner_pmb::text AS id_kuesioner, pj.nama AS label,
            (SELECT COUNT(DISTINCT j.id_pendaftar)::int
               FROM jawaban_kuesioner_pendaftar j
               JOIN pendaftar p ON p.id = j.id_pendaftar
               WHERE j.id_pilihan_jawaban_kuesioner_pmb = pj.id AND ${scope}) AS jumlah
         FROM pilihan_jawaban_kuesioner_pmb pj
         WHERE EXISTS (SELECT 1 FROM kuesioner_pendaftaran kp WHERE kp.id_kuesioner_pmb = pj.id_kuesioner_pmb AND kp.id_periode_pendaftaran = ${periode})
         ORDER BY pj.id_kuesioner_pmb, pj.kode`,
      ),
      prisma.$queryRaw<{ id_kuesioner: string; teks: string; create_at: Date | null }[]>(
         Prisma.sql`SELECT j.id_kuesioner_pmb::text AS id_kuesioner, TRIM(j.jawaban_teks) AS teks, j.create_at
         FROM jawaban_kuesioner_pendaftar j
         JOIN pendaftar p ON p.id = j.id_pendaftar
         WHERE ${scope} AND TRIM(COALESCE(j.jawaban_teks, '')) <> ''
            AND EXISTS (SELECT 1 FROM kuesioner_pendaftaran kp WHERE kp.id_kuesioner_pmb = j.id_kuesioner_pmb AND kp.id_periode_pendaftaran = ${periode})
         ORDER BY j.create_at DESC NULLS LAST`,
      ),
   ]);

   const pilihanPerSoal = new Map<string, Item[]>();
   for (const row of pilihan) {
      const daftar = pilihanPerSoal.get(row.id_kuesioner) ?? [];
      daftar.push({ label: row.label, jumlah: row.jumlah });
      pilihanPerSoal.set(row.id_kuesioner, daftar);
   }

   const teksPerSoal = new Map<string, string[]>();
   for (const row of teks) {
      const daftar = teksPerSoal.get(row.id_kuesioner) ?? [];
      daftar.push(row.teks);
      teksPerSoal.set(row.id_kuesioner, daftar);
   }

   return {
      responden,
      pertanyaan: soal.map((s) => {
         const terbuka = s.jenis_pertanyaan === "pertanyaan_terbuka";
         const semuaTeks = terbuka ? (teksPerSoal.get(s.id) ?? []) : [];
         return {
            id: s.id,
            pertanyaan: s.pertanyaan,
            jenis: s.jenis_pertanyaan,
            pilihan: terbuka ? [] : (pilihanPerSoal.get(s.id) ?? []),
            jawaban_teks: semuaTeks.slice(0, MAKS_TEKS),
            jumlah_teks: semuaTeks.length,
         };
      }),
   };
};
