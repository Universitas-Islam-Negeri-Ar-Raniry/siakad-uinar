import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import type { BarisEksporSyarat } from "../../kelulusan/excel";
import { KODE_SYARAT_ADMINISTRASI } from "../../pendaftar/berkas";
import { statusVerifikasiSql } from "../../pendaftar/repository";
import type { StatusVerifikasi, StatusVerifikasiPendaftar } from "../../pendaftar/verifikasi-berkas";
import { potong } from "../nilai-seleksi/aturan";
import {
   hitungBerkas,
   LABEL_STATUS_BERKAS,
   LABEL_STATUS_SYARAT,
   lingkupSyarat,
   ringkasSyarat,
   type FilterSyarat,
   type JumlahBerkas,
   type RingkasanSyarat,
} from "./aturan";

type Nama = { nama: string } | null;

export type SyaratSeleksiRow = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   finalisasi_data: "IYA" | "TIDAK";
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };
   jenis_program: { nama: string } | null;
   status: StatusVerifikasiPendaftar;
   /** `null` = pas foto belum diunggah. */
   foto: StatusVerifikasi | null;
   berkas: JumlahBerkas;
};

const selectBaris = {
   id: true,
   kode_pendaftar: true,
   nama_mahasiswa: true,
   finalisasi_data: true,
   status_verifikasi_foto: true,
   id_periode_pendaftaran: true,
   periode_pendaftaran: { select: { periode: { select: { nama: true } }, gelombang: { select: { nama: true } }, jalur_pendaftaran: { select: { nama: true } } } },
   jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
   berkas_pendaftar: {
      where: { syarat_pendaftaran: { jenis_syarat_seleksi: { kode: KODE_SYARAT_ADMINISTRASI } } },
      select: { id_syarat_pendaftaran: true, status_verifikasi: true },
   },
} satisfies Prisma.pendaftarSelect;

/** Id dan status verifikasi pendaftar yang lolos filter; status dihitung dalam lingkup filter lain. */
const statusSql = (f: FilterSyarat) => {
   const saring = f.status ? Prisma.sql`WHERE s.status = ${f.status}` : Prisma.empty;
   return Prisma.sql`SELECT s.id, s.status FROM (${statusVerifikasiSql(Prisma.join(lingkupSyarat(f), " AND "))}) s ${saring}`;
};

/** Id dan status urut periode terbaru lalu kode pendaftar; `halaman` membatasi LIMIT/OFFSET. Raw SQL: lihat `statusVerifikasiSql`. */
const getIdUrutRepository = async (prisma: PrismaClient, f: FilterSyarat, halaman?: { take: number; skip: number }) => {
   const batas = halaman ? Prisma.sql`LIMIT ${halaman.take} OFFSET ${halaman.skip}` : Prisma.empty;
   return await prisma.$queryRaw<{ id: string; status: StatusVerifikasiPendaftar }[]>`
      SELECT p.id, s.status FROM pendaftar p
      JOIN (${statusSql(f)}) s ON s.id = p.id
      JOIN periode_pendaftaran pp ON pp.id = p.id_periode_pendaftaran
      ORDER BY pp.tanggal_mulai DESC, p.kode_pendaftar ASC, p.id ASC
      ${batas}`;
};

const UKURAN_POTONGAN = 1000;

/** Muat baris lengkap untuk id (urutan dipertahankan), per potongan agar parameter bind tetap kecil. */
const muatBaris = async (prisma: PrismaClient, urut: { id: string; status: StatusVerifikasiPendaftar }[]): Promise<SyaratSeleksiRow[]> => {
   const ids = urut.map((r) => r.id);
   const rows = (await Promise.all(potong(ids, UKURAN_POTONGAN).map((bagian) => prisma.pendaftar.findMany({ where: { id: { in: bagian } }, select: selectBaris })))).flat();
   const idPeriode = [...new Set(rows.map((r) => r.id_periode_pendaftaran))];
   const syarat = idPeriode.length
      ? await prisma.syarat_pendaftaran.findMany({
           where: { id_periode_pendaftaran: { in: idPeriode }, jenis_syarat_seleksi: { kode: KODE_SYARAT_ADMINISTRASI } },
           select: { id: true, wajib: true, id_periode_pendaftaran: true },
        })
      : [];
   const byId = new Map(rows.map((r) => [r.id, r]));
   return urut.flatMap(({ id, status }) => {
      const r = byId.get(id);
      if (!r) return [];
      return [
         {
            id: r.id,
            kode_pendaftar: r.kode_pendaftar,
            nama_mahasiswa: r.nama_mahasiswa,
            finalisasi_data: r.finalisasi_data,
            periode_pendaftaran: r.periode_pendaftaran,
            jenis_program: r.jenis_program_periode_pendaftaran?.jenis_program ?? null,
            status,
            foto: r.status_verifikasi_foto,
            berkas: hitungBerkas(
               syarat.filter((s) => s.id_periode_pendaftaran === r.id_periode_pendaftaran),
               r.berkas_pendaftar,
            ),
         },
      ];
   });
};

export const getAllRepository = async (prisma: PrismaClient, f: FilterSyarat & { take: number; skip: number }): Promise<{ data: SyaratSeleksiRow[]; total: number }> => {
   const [urut, [jumlah]] = await Promise.all([
      getIdUrutRepository(prisma, f, { take: f.take, skip: f.skip }),
      prisma.$queryRaw<{ total: number }[]>`SELECT COUNT(*)::int AS total FROM (${statusSql(f)}) t`,
   ]);
   return { data: await muatBaris(prisma, urut), total: jumlah?.total ?? 0 };
};

/** Ringkasan per status untuk cakupan periode dan jenis program (tanpa status dan cari). */
export const getRingkasanRepository = async (prisma: PrismaClient, f: FilterSyarat): Promise<RingkasanSyarat> => {
   const cakupan: FilterSyarat = { id_periode_pendaftaran: f.id_periode_pendaftaran, id_jenis_program: f.id_jenis_program };
   const rows = await prisma.$queryRaw<{ status: StatusVerifikasiPendaftar; jumlah: number }[]>`
      SELECT t.status, COUNT(*)::int AS jumlah FROM (${statusSql(cakupan)}) t GROUP BY t.status`;
   return ringkasSyarat(rows);
};

const labelPeriode = (p: SyaratSeleksiRow["periode_pendaftaran"]) => [p.periode?.nama, p.gelombang?.nama, p.jalur_pendaftaran?.nama].filter(Boolean).join(" · ");

/** Semua baris filter tanpa paging, dalam bentuk `eksporSyaratSeleksi`. */
export const getBarisEksporRepository = async (prisma: PrismaClient, f: FilterSyarat): Promise<BarisEksporSyarat[]> => {
   const rows = await muatBaris(prisma, await getIdUrutRepository(prisma, f));
   return rows.map((r) => ({
      kode: r.kode_pendaftar,
      nama: r.nama_mahasiswa,
      periode: labelPeriode(r.periode_pendaftaran),
      jenis_program: r.jenis_program?.nama ?? "",
      ...r.berkas,
      foto: r.foto ? LABEL_STATUS_BERKAS[r.foto] : "Belum diunggah",
      status: LABEL_STATUS_SYARAT[r.status],
   }));
};
