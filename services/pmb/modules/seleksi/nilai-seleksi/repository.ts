import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import type { BarisEksporNilai } from "../../kelulusan/excel";
import { statusVerifikasiSql } from "../../pendaftar/repository";
import { selectTahapan, tahapanDariJadwal } from "../../pengaturan/periode-pendaftaran/kelulusan";
import {
   hitungNilaiPendaftar,
   kolomTahapan,
   LABEL_STATUS_NILAI,
   lingkupNilai,
   potong,
   ringkasNilai,
   teksNilaiTahapan,
   type FilterNilai,
   type HasilNilai,
   type RingkasanNilai,
   type TahapanJadwal,
} from "./aturan";

type Nama = { nama: string } | null;

export type NilaiSeleksiRow = HasilNilai & {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };
   jenis_program: { nama: string } | null;
   pilihan: { pilihan_ke: number; prodi: string }[];
};

const selectNilai = {
   id: true,
   id_jenis_program_periode_pendaftaran: true,
   nilai_seleksi_pendaftar: { select: { id_jadwal_seleksi_pendaftaran: true, hadir: true, nilai: true } },
} satisfies Prisma.pendaftarSelect;

const selectBaris = {
   ...selectNilai,
   id: true,
   kode_pendaftar: true,
   nama_mahasiswa: true,
   periode_pendaftaran: { select: { periode: { select: { nama: true } }, gelombang: { select: { nama: true } }, jalur_pendaftaran: { select: { nama: true } } } },
   jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
   pilihan_prodi_pendaftar: {
      orderBy: { pilihan_ke: "asc" },
      select: { pilihan_ke: true, program_studi: { select: { nama: true, tingkat_pend: { select: { jenjang: true } } } } },
   },
} satisfies Prisma.pendaftarSelect;

type BarisNilaiMentah = Prisma.pendaftarGetPayload<{ select: typeof selectNilai }>;
type BarisMentah = Prisma.pendaftarGetPayload<{ select: typeof selectBaris }>;

/** Id peserta layak yang lolos filter, dihitung seluruhnya di SQL (tanpa daftar id sebagai parameter). */
const idLayakSql = (f: FilterNilai) =>
   Prisma.sql`SELECT s.id FROM (${statusVerifikasiSql(Prisma.join(lingkupNilai(f), " AND "))}) s WHERE s.status = 'TERVERIFIKASI'`;

/** Id urut periode terbaru lalu kode pendaftar; `halaman` membatasi LIMIT/OFFSET. Raw SQL: lihat `statusVerifikasiSql`. */
const getIdUrutRepository = async (prisma: PrismaClient, f: FilterNilai, halaman?: { take: number; skip: number }): Promise<string[]> => {
   const batas = halaman ? Prisma.sql`LIMIT ${halaman.take} OFFSET ${halaman.skip}` : Prisma.empty;
   const rows = await prisma.$queryRaw<{ id: string }[]>`
      SELECT p.id FROM pendaftar p
      JOIN periode_pendaftaran pp ON pp.id = p.id_periode_pendaftaran
      WHERE p.id IN (${idLayakSql(f)})
      ORDER BY pp.tanggal_mulai DESC, p.kode_pendaftar ASC, p.id ASC
      ${batas}`;
   return rows.map((r) => r.id);
};

const UKURAN_POTONGAN = 1000;

/** Muat baris untuk id (urutan id dipertahankan), per potongan agar parameter bind tetap kecil. */
const muatBaris = async <T extends { id: string }>(ids: string[], muat: (bagian: string[]) => Promise<T[]>): Promise<T[]> => {
   const byId = new Map((await Promise.all(potong(ids, UKURAN_POTONGAN).map(muat))).flat().map((r) => [r.id, r]));
   return ids.flatMap((id) => byId.get(id) ?? []);
};

const muatLengkap = (prisma: PrismaClient, ids: string[]) =>
   muatBaris(ids, (bagian) => prisma.pendaftar.findMany({ where: { id: { in: bagian } }, select: selectBaris }));

/** Tahapan banyak jenis program dalam satu query, dikelompokkan per jenis program. */
const getTahapanBanyakRepository = async (prisma: PrismaClient, idJpp: string[]): Promise<Map<string, TahapanJadwal[]>> => {
   const unik = [...new Set(idJpp)];
   if (unik.length === 0) return new Map();
   const rows = await prisma.jadwal_seleksi_pendaftaran.findMany({
      where: { id_jenis_program_periode_pendaftaran: { in: unik } },
      select: selectTahapan,
      orderBy: { seleksi_pendaftaran: { urutan: "asc" } },
   });
   return new Map(unik.map((id) => [id, tahapanDariJadwal(rows.filter((r) => r.id_jenis_program_periode_pendaftaran === id))]));
};

const hitung = (r: BarisNilaiMentah, tahapan: Map<string, TahapanJadwal[]>): HasilNilai =>
   hitungNilaiPendaftar(
      tahapan.get(r.id_jenis_program_periode_pendaftaran) ?? [],
      r.nilai_seleksi_pendaftar.map((n) => ({ id_jadwal: n.id_jadwal_seleksi_pendaftaran, hadir: n.hadir === "IYA", nilai: n.nilai === null ? null : Number(n.nilai) })),
   );

const keBaris = (r: BarisMentah, tahapan: Map<string, TahapanJadwal[]>): NilaiSeleksiRow => ({
   id: r.id,
   kode_pendaftar: r.kode_pendaftar,
   nama_mahasiswa: r.nama_mahasiswa,
   periode_pendaftaran: r.periode_pendaftaran,
   jenis_program: r.jenis_program_periode_pendaftaran?.jenis_program ?? null,
   pilihan: r.pilihan_prodi_pendaftar.map((p) => ({ pilihan_ke: Number(p.pilihan_ke), prodi: `${p.program_studi.tingkat_pend.jenjang} ${p.program_studi.nama}` })),
   ...hitung(r, tahapan),
});

/** Semua baris cakupan (tanpa paging) dalam bentuk `NilaiSeleksiRow`. */
const getSemuaBarisRepository = async (prisma: PrismaClient, f: FilterNilai): Promise<NilaiSeleksiRow[]> => {
   const rows = await muatLengkap(prisma, await getIdUrutRepository(prisma, f));
   const tahapan = await getTahapanBanyakRepository(prisma, rows.map((r) => r.id_jenis_program_periode_pendaftaran));
   return rows.map((r) => keBaris(r, tahapan));
};

export const getAllRepository = async (prisma: PrismaClient, f: FilterNilai & { take: number; skip: number }): Promise<{ data: NilaiSeleksiRow[]; total: number }> => {
   const [ids, [jumlah]] = await Promise.all([
      getIdUrutRepository(prisma, f, { take: f.take, skip: f.skip }),
      prisma.$queryRaw<{ total: number }[]>`SELECT COUNT(*)::int AS total FROM (${idLayakSql(f)}) t`,
   ]);
   const rows = await muatLengkap(prisma, ids);
   const tahapan = await getTahapanBanyakRepository(prisma, rows.map((r) => r.id_jenis_program_periode_pendaftaran));
   return { data: rows.map((r) => keBaris(r, tahapan)), total: jumlah?.total ?? 0 };
};

export const getRingkasanRepository = async (prisma: PrismaClient, f: FilterNilai): Promise<RingkasanNilai> => {
   const rows = await muatBaris(await getIdUrutRepository(prisma, f), (bagian) => prisma.pendaftar.findMany({ where: { id: { in: bagian } }, select: selectNilai }));
   const tahapan = await getTahapanBanyakRepository(prisma, rows.map((r) => r.id_jenis_program_periode_pendaftaran));
   return ringkasNilai(rows.map((r) => hitung(r, tahapan).status));
};

const labelPeriode = (p: NilaiSeleksiRow["periode_pendaftaran"]) => [p.periode?.nama, p.gelombang?.nama, p.jalur_pendaftaran?.nama].filter(Boolean).join(" · ");

/** Semua baris filter tanpa paging, dalam bentuk `eksporNilaiSeleksi`. */
export const getBarisEksporRepository = async (prisma: PrismaClient, f: FilterNilai): Promise<{ tahapan: string[]; baris: BarisEksporNilai[] }> => {
   const rows = await getSemuaBarisRepository(prisma, f);
   return {
      tahapan: kolomTahapan(rows),
      baris: rows.map((r) => ({
         kode: r.kode_pendaftar,
         nama: r.nama_mahasiswa,
         periode: labelPeriode(r.periode_pendaftaran),
         jenis_program: r.jenis_program?.nama ?? "",
         pilihan: r.pilihan.map((p) => `${p.pilihan_ke}. ${p.prodi}`).join("; "),
         nilai: Object.fromEntries(r.tahapan.map((t) => [t.nama, teksNilaiTahapan(t)])),
         nilai_akhir: r.nilai_akhir,
         status: LABEL_STATUS_NILAI[r.status],
         alasan: r.alasan ?? "",
      })),
   };
};
