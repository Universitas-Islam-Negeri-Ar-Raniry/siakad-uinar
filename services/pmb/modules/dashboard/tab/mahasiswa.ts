import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { potongTop } from "../bantu";
import type { Lingkup } from "../lingkup";
import { scopeSql, scopeWhere } from "../lingkup";

/** Mahasiswa = pendaftar dalam lingkup yang sudah punya NIM (daftar_ulang_pendaftar.nim terisi). Raw SQL: lihat catatan di `statistik-sql.ts`. */
export const getMahasiswa = async (prisma: PrismaClient, lingkup: Lingkup, _query: Record<string, unknown>, hariIni: string) => {
   const scope = scopeSql(lingkup);

   const [[angka], fakultas, nimTerbaru] = await Promise.all([
      prisma.$queryRaw<{ total: number; perempuan: number; rata_usia: number | null; kebutuhan_khusus: number }[]>(
         Prisma.sql`SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE p.jenis_kelamin = 'P')::int AS perempuan,
            ROUND(AVG(EXTRACT(EPOCH FROM AGE(${hariIni}::date, p.tanggal_lahir)) / 31557600)::numeric, 1)::float8 AS rata_usia,
            COUNT(*) FILTER (WHERE p.kebutuhan_khusus = 'IYA')::int AS kebutuhan_khusus
         FROM pendaftar p
         JOIN daftar_ulang_pendaftar du ON du.id_pendaftar = p.id
         WHERE ${scope} AND du.nim IS NOT NULL`,
      ),
      prisma.$queryRaw<{ label: string; jumlah: number }[]>(Prisma.sql`SELECT f.nama AS label, COUNT(*)::int AS jumlah
         FROM pendaftar p
         JOIN daftar_ulang_pendaftar du ON du.id_pendaftar = p.id
         JOIN program_studi_pendaftaran psp ON psp.id = du.id_program_studi_pendaftaran
         JOIN program_studi ps ON ps.id = psp.id_program_studi
         JOIN fakultas f ON f.id = ps.id_fakultas
         WHERE ${scope} AND du.nim IS NOT NULL
         GROUP BY f.id, f.nama`),
      prisma.daftar_ulang_pendaftar.findMany({
         where: { nim: { not: null }, pendaftar: scopeWhere(lingkup) },
         orderBy: [{ lunas_pada: { sort: "desc", nulls: "last" } }, { nim: "desc" }],
         take: 10,
         select: {
            nim: true,
            pendaftar: { select: { nama_mahasiswa: true } },
            program_studi_pendaftaran: { select: { program_studi: { select: { nama: true } } } },
         },
      }),
   ]);

   return {
      total: angka.total,
      perempuan: angka.perempuan,
      rata_usia: angka.total ? angka.rata_usia : null,
      kebutuhan_khusus: angka.kebutuhan_khusus,
      per_fakultas: potongTop(fakultas, 6),
      nim_terbaru: nimTerbaru.map((row) => ({
         nim: row.nim,
         nama: row.pendaftar.nama_mahasiswa,
         prodi: row.program_studi_pendaftaran.program_studi.nama,
      })),
   };
};
