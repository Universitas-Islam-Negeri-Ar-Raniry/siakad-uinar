import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { kunciKelulusan } from "../../kelulusan/aturan";
import { hariIniLokal } from "../../kelulusan/repository";
import { statusVerifikasiSql } from "../../pendaftar/repository";
import { jadwalSeleksiPendaftaranOrderBy } from "../../pengaturan/periode-pendaftaran/repository";
import { hitungProgres, type FilterPengisian, type Progres } from "./aturan";

const selectJadwal = {
   id: true,
   id_periode_pendaftaran: true,
   id_jenis_program_periode_pendaftaran: true,
   tanggal_mulai: true,
   tanggal_selesai: true,
   jam_mulai: true,
   jam_selesai: true,
   periode_pendaftaran: {
      select: {
         id: true,
         status: true,
         tanggal_mulai: true,
         tanggal_berakhir: true,
         tanggal_pengumuman: true,
         periode: { select: { nama: true } },
         gelombang: { select: { nama: true } },
         jalur_pendaftaran: { select: { nama: true } },
      },
   },
   seleksi_pendaftaran: { select: { urutan: true, jenis_seleksi: { select: { kode: true, nama: true, kelulusan: true, wajib_mengikuti: true } } } },
   jenis_program_periode_pendaftaran: { select: { kelulusan_ditetapkan_pada: true, jenis_program: { select: { kode: true, nama: true } } } },
} satisfies Prisma.jadwal_seleksi_pendaftaranSelect;

type JadwalMentah = Prisma.jadwal_seleksi_pendaftaranGetPayload<{ select: typeof selectJadwal }>;
type Hitungan = { peserta: number; tidak_hadir: number; nilai_terisi: number };

export type PengisianNilaiRow = {
   id: string;
   id_periode_pendaftaran: string;
   periode_pendaftaran: Omit<JadwalMentah["periode_pendaftaran"], "tanggal_pengumuman">;
   tahapan: { kode: string; nama: string; urutan: number };
   kelulusan: JadwalMentah["seleksi_pendaftaran"]["jenis_seleksi"]["kelulusan"];
   wajib: boolean;
   jenis_program: { kode: string; nama: string } | null;
   tanggal_mulai: JadwalMentah["tanggal_mulai"];
   tanggal_selesai: JadwalMentah["tanggal_selesai"];
   jam_mulai: JadwalMentah["jam_mulai"];
   jam_selesai: JadwalMentah["jam_selesai"];
   progres: Progres;
};

/** Jadwal tahapan yang memakai nilai atau wajib diikuti (aturan `pakaiNilai`), lolos filter selain status. */
const getJadwalRepository = async (prisma: PrismaClient, f: FilterPengisian) =>
   await prisma.jadwal_seleksi_pendaftaran.findMany({
      where: {
         seleksi_pendaftaran: {
            ...(f.id_jenis_seleksi ? { id_jenis_seleksi: f.id_jenis_seleksi } : {}),
            jenis_seleksi: { OR: [{ kelulusan: "nilai" }, { wajib_mengikuti: "IYA" }] },
         },
         ...(f.id_periode_pendaftaran ? { id_periode_pendaftaran: f.id_periode_pendaftaran } : {}),
         ...(f.id_jenis_program_periode_pendaftaran ? { id_jenis_program_periode_pendaftaran: f.id_jenis_program_periode_pendaftaran } : {}),
         ...(f.search
            ? {
                 OR: [
                    { seleksi_pendaftaran: { jenis_seleksi: { kode: { contains: f.search, mode: "insensitive" } } } },
                    { seleksi_pendaftaran: { jenis_seleksi: { nama: { contains: f.search, mode: "insensitive" } } } },
                    { jenis_program_periode_pendaftaran: { jenis_program: { nama: { contains: f.search, mode: "insensitive" } } } },
                 ],
              }
            : {}),
      },
      select: selectJadwal,
      // `id_periode_pendaftaran` menjaga baris satu periode tetap berurutan saat tabel dikelompokkan per periode.
      orderBy: [{ periode_pendaftaran: { tanggal_mulai: "desc" } }, { id_periode_pendaftaran: "asc" }, ...jadwalSeleksiPendaftaranOrderBy],
   });

/**
 * Jumlah peserta layak (aktif, TERVERIFIKASI, jenis program sama; sama dengan `getIdPesertaLayakRepository`) dan isian
 * nilai peserta layak per jadwal, dalam satu query. Nilai milik pendaftar yang tidak lagi layak tidak dihitung.
 * Raw SQL: lihat `statusVerifikasiSql`.
 */
const getHitunganRepository = async (prisma: PrismaClient, jadwal: { id: string; id_jenis_program_periode_pendaftaran: string }[]): Promise<Map<string, Hitungan>> => {
   if (jadwal.length === 0) return new Map();
   const idJadwal = jadwal.map((j) => j.id);
   const idJpp = [...new Set(jadwal.map((j) => j.id_jenis_program_periode_pendaftaran))];
   const scope = Prisma.sql`p.aktif = 'IYA' AND p.id_jenis_program_periode_pendaftaran = ANY(${idJpp}::uuid[])`;
   const rows = await prisma.$queryRaw<{ id: string; peserta: number; tidak_hadir: number; nilai_terisi: number }[]>`
      WITH layak AS (
         SELECT p.id, p.id_jenis_program_periode_pendaftaran AS jpp
         FROM (${statusVerifikasiSql(scope)}) s JOIN pendaftar p ON p.id = s.id
         WHERE s.status = 'TERVERIFIKASI'
      ),
      peserta AS (SELECT jpp, COUNT(*)::int AS jumlah FROM layak GROUP BY jpp),
      isian AS (
         SELECT n.id_jadwal_seleksi_pendaftaran AS id,
            COUNT(*) FILTER (WHERE n.hadir = 'TIDAK')::int AS tidak_hadir,
            COUNT(*) FILTER (WHERE n.hadir = 'IYA' AND n.nilai IS NOT NULL)::int AS nilai_terisi
         FROM nilai_seleksi_pendaftar n JOIN layak l ON l.id = n.id_pendaftar
         WHERE n.id_jadwal_seleksi_pendaftaran = ANY(${idJadwal}::uuid[])
         GROUP BY n.id_jadwal_seleksi_pendaftaran
      )
      SELECT j.id, COALESCE(pe.jumlah, 0)::int AS peserta, COALESCE(i.tidak_hadir, 0)::int AS tidak_hadir, COALESCE(i.nilai_terisi, 0)::int AS nilai_terisi
      FROM jadwal_seleksi_pendaftaran j
      LEFT JOIN peserta pe ON pe.jpp = j.id_jenis_program_periode_pendaftaran
      LEFT JOIN isian i ON i.id = j.id
      WHERE j.id = ANY(${idJadwal}::uuid[])`;
   return new Map(rows.map(({ id, ...h }) => [id, h]));
};

/** Semua jadwal yang lolos filter (selain status) beserta progresnya, urut periode terbaru lalu urutan tahapan. */
export const getBarisRepository = async (prisma: PrismaClient, f: FilterPengisian): Promise<PengisianNilaiRow[]> => {
   const jadwal = await getJadwalRepository(prisma, f);
   const hitungan = await getHitunganRepository(prisma, jadwal);
   const hari = hariIniLokal();

   return jadwal.map((j) => {
      const { tanggal_pengumuman, ...periode } = j.periode_pendaftaran;
      const jenis = j.seleksi_pendaftaran.jenis_seleksi;
      const terkunci = kunciKelulusan({
         tanggal_pengumuman: DateHelper.toISODate(tanggal_pengumuman),
         ditetapkan_pada: j.jenis_program_periode_pendaftaran.kelulusan_ditetapkan_pada,
         hari,
      });
      return {
         id: j.id,
         id_periode_pendaftaran: j.id_periode_pendaftaran,
         periode_pendaftaran: periode,
         tahapan: { kode: jenis.kode, nama: jenis.nama, urutan: Number(j.seleksi_pendaftaran.urutan) },
         kelulusan: jenis.kelulusan,
         wajib: jenis.wajib_mengikuti === "IYA",
         jenis_program: j.jenis_program_periode_pendaftaran.jenis_program ?? null,
         tanggal_mulai: j.tanggal_mulai,
         tanggal_selesai: j.tanggal_selesai,
         jam_mulai: j.jam_mulai,
         jam_selesai: j.jam_selesai,
         progres: hitungProgres({ bernilai: jenis.kelulusan === "nilai", terkunci, ...(hitungan.get(j.id) ?? { peserta: 0, tidak_hadir: 0, nilai_terisi: 0 }) }),
      };
   });
};
