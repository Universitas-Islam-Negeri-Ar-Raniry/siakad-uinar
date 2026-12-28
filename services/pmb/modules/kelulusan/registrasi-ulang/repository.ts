import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { faseDaftarUlang, labelStatusDaftarUlang, statusDaftarUlang, type FaseDaftarUlang, type StatusDaftarUlang } from "../../daftar-ulang/aturan";
import { hariIniLokal } from "../repository";
import { bangunWhereRegistrasi, URUTAN_REGISTRASI, type FilterRegistrasi, type RingkasanRegistrasi } from "./aturan";

type Nama = { nama: string } | null;

export type RegistrasiUlangRow = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   nik: string;
   aktif: boolean;
   handphone: string | null;
   telepon: string | null;
   email: string | null;
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama; tanggal_awal_daftar_ulang: string; tanggal_akhir_daftar_ulang: string };
   fase: FaseDaftarUlang;
   jenis_program: { nama: string } | null;
   prodi_diterima: { id: string; nama: string; jenjang: string } | null;
   daftar_ulang: { dikonfirmasi_pada: Date; lunas_pada: Date | null; lunas_oleh: string | null; catatan_pembayaran: string | null; nim: string | null } | null;
   status: StatusDaftarUlang;
   nim_dibatalkan: boolean;
};

/** Tanggal hari ini (Asia/Jakarta) sebagai `Date` tengah malam UTC, untuk dibandingkan dengan kolom `@db.Date`. */
const hariIni = () => new Date(hariIniLokal());
const whereDari = (f: FilterRegistrasi) => bangunWhereRegistrasi(f, hariIni());

const selectBaris = (idProgramStudi?: string) =>
   ({
      id: true,
      kode_pendaftar: true,
      nama_mahasiswa: true,
      nik: true,
      aktif: true,
      handphone: true,
      telepon: true,
      email: true,
      jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
      periode_pendaftaran: {
         select: {
            periode: { select: { nama: true } },
            gelombang: { select: { nama: true } },
            jalur_pendaftaran: { select: { nama: true } },
            tanggal_awal_daftar_ulang: true,
            tanggal_akhir_daftar_ulang: true,
         },
      },
      pilihan_prodi_pendaftar: {
         where: { status_lulus: "DITERIMA", ...(idProgramStudi ? { id_program_studi: idProgramStudi } : {}) },
         orderBy: { pilihan_ke: "asc" },
         take: 1,
         select: { program_studi: { select: { id: true, nama: true, tingkat_pend: { select: { jenjang: true } } } } },
      },
      daftar_ulang_pendaftar: { select: { dikonfirmasi_pada: true, lunas_pada: true, lunas_oleh: true, catatan_pembayaran: true, nim: true } },
      pembatalan_nim_pendaftar: { select: { id: true } },
   }) satisfies Prisma.pendaftarSelect;

type BarisMentah = Prisma.pendaftarGetPayload<{ select: ReturnType<typeof selectBaris> }>;

const keBaris = (r: BarisMentah, hari: string): RegistrasiUlangRow => {
   const { tanggal_awal_daftar_ulang, tanggal_akhir_daftar_ulang, ...periode } = r.periode_pendaftaran;
   const awal = DateHelper.toISODate(tanggal_awal_daftar_ulang) ?? "";
   const akhir = DateHelper.toISODate(tanggal_akhir_daftar_ulang) ?? "";
   const prodi = r.pilihan_prodi_pendaftar[0]?.program_studi;
   return {
      id: r.id,
      kode_pendaftar: r.kode_pendaftar,
      nama_mahasiswa: r.nama_mahasiswa,
      nik: r.nik,
      aktif: r.aktif === "IYA",
      handphone: r.handphone,
      telepon: r.telepon,
      email: r.email,
      periode_pendaftaran: { ...periode, tanggal_awal_daftar_ulang: awal, tanggal_akhir_daftar_ulang: akhir },
      fase: faseDaftarUlang({ hari, awal, akhir }),
      jenis_program: r.jenis_program_periode_pendaftaran?.jenis_program ?? null,
      prodi_diterima: prodi ? { id: prodi.id, nama: prodi.nama, jenjang: prodi.tingkat_pend.jenjang } : null,
      daftar_ulang: r.daftar_ulang_pendaftar,
      status: statusDaftarUlang(r.daftar_ulang_pendaftar),
      nim_dibatalkan: Boolean(r.pembatalan_nim_pendaftar),
   };
};

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: FilterRegistrasi & { take: number; skip: number },
): Promise<{ data: RegistrasiUlangRow[]; total: number }> => {
   const where = whereDari(filter);
   const [rows, total] = await Promise.all([
      prisma.pendaftar.findMany({ where, orderBy: URUTAN_REGISTRASI, take: filter.take, skip: filter.skip, select: selectBaris(filter.id_program_studi) }),
      prisma.pendaftar.count({ where }),
   ]);
   const hari = hariIniLokal();
   return { data: rows.map((r) => keBaris(r, hari)), total };
};

export const getRingkasanRepository = async (prisma: PrismaClient, f: FilterRegistrasi): Promise<RingkasanRegistrasi> => {
   const cakupan: FilterRegistrasi = { id_periode_pendaftaran: f.id_periode_pendaftaran, id_jenis_program: f.id_jenis_program, id_program_studi: f.id_program_studi };
   const hitung = (status: FilterRegistrasi["status"]) => prisma.pendaftar.count({ where: whereDari({ ...cakupan, status }) });
   const [diterima, belum, menunggu, lunas] = await Promise.all([hitung(""), hitung("BELUM"), hitung("MENUNGGU_PEMBAYARAN"), hitung("LUNAS")]);
   return { diterima, belum, menunggu, lunas };
};

export type RegistrasiUlangDetail = RegistrasiUlangRow & {
   foto_diperbarui: Date | null;
   pembatalan_nim: { nim: string; alasan: string; dibatalkan_pada: Date; dibatalkan_oleh: string | null } | null;
};

/** Satu pendaftar dalam cakupan tabel; `null` bila di luar cakupan atau tidak ada. */
export const getDetailRepository = async (prisma: PrismaClient, id: string): Promise<RegistrasiUlangDetail | null> => {
   const r = await prisma.pendaftar.findFirst({
      where: { AND: [{ id }, whereDari({})] },
      select: {
         ...selectBaris(),
         foto_diperbarui: true,
         pembatalan_nim_pendaftar: { select: { id: true, nim: true, alasan: true, dibatalkan_pada: true, dibatalkan_oleh: true } },
      },
   });
   if (!r) return null;
   const pembatalan = r.pembatalan_nim_pendaftar;
   return {
      ...keBaris(r, hariIniLokal()),
      foto_diperbarui: r.foto_diperbarui,
      pembatalan_nim: pembatalan
         ? { nim: pembatalan.nim, alasan: pembatalan.alasan, dibatalkan_pada: pembatalan.dibatalkan_pada, dibatalkan_oleh: pembatalan.dibatalkan_oleh }
         : null,
   };
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const [periode, jenisProgram, prodi] = await Promise.all([
      prisma.periode_pendaftaran.findMany({
         where: { program_studi_pendaftaran: { some: {} } },
         orderBy: [{ tanggal_mulai: "desc" }, { id: "asc" }],
         select: {
            id: true,
            id_periode: true,
            tanggal_mulai: true,
            periode: { select: { nama: true } },
            gelombang: { select: { nama: true } },
            jalur_pendaftaran: { select: { nama: true } },
            program_studi_pendaftaran: { select: { id_program_studi: true }, distinct: ["id_program_studi"] },
            jenis_program_periode_pendaftaran: { select: { id_jenis_program: true } },
         },
      }),
      prisma.jenis_program.findMany({
         where: { jenis_program_periode_pendaftaran: { some: {} } },
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      prisma.program_studi.findMany({
         where: { program_studi_pendaftaran: { some: {} } },
         orderBy: { nama: "asc" },
         select: { id: true, nama: true, tingkat_pend: { select: { jenjang: true } } },
      }),
   ]);

   return {
      periode_pendaftaran: periode.map(({ program_studi_pendaftaran, jenis_program_periode_pendaftaran, id_periode, ...p }) => ({
         ...p,
         id_periode: Number(id_periode),
         id_program_studi: program_studi_pendaftaran.map((x) => x.id_program_studi),
         id_jenis_program: jenis_program_periode_pendaftaran.map((x) => x.id_jenis_program),
      })),
      jenis_program: jenisProgram,
      program_studi: prodi.map((p) => ({ id: p.id, nama: p.nama, jenjang: p.tingkat_pend.jenjang })),
   };
};

/** Pendaftar yang diminta beserta penanda cakupan (diterima, sudah diumumkan), untuk dipilah sebelum tandai lunas atau batalkan. */
export const getTargetLunasRepository = async (
   prisma: PrismaClient,
   ids: string[],
): Promise<{ id: string; kode: string; dikonfirmasi_pada: Date | null; lunas: boolean; dalam_cakupan: boolean }[]> => {
   const [rows, cakupan] = await Promise.all([
      prisma.pendaftar.findMany({
         where: { id: { in: ids } },
         select: { id: true, kode_pendaftar: true, daftar_ulang_pendaftar: { select: { dikonfirmasi_pada: true, lunas_pada: true } } },
      }),
      prisma.pendaftar.findMany({ where: { AND: [{ id: { in: ids } }, whereDari({})] }, select: { id: true } }),
   ]);
   const dalam = new Set(cakupan.map((r) => r.id));
   return rows.map((r) => ({
      id: r.id,
      kode: r.kode_pendaftar,
      dikonfirmasi_pada: r.daftar_ulang_pendaftar?.dikonfirmasi_pada ?? null,
      lunas: Boolean(r.daftar_ulang_pendaftar?.lunas_pada),
      dalam_cakupan: dalam.has(r.id),
   }));
};

/** Semua baris filter tanpa paging, dalam bentuk baris `eksporDaftarUlang`. */
export const getBarisEksporRepository = async (prisma: PrismaClient, f: FilterRegistrasi) => {
   const rows = await prisma.pendaftar.findMany({ where: whereDari(f), orderBy: URUTAN_REGISTRASI, select: selectBaris(f.id_program_studi) });
   const hari = hariIniLokal();
   return rows.map((r) => {
      const b = keBaris(r, hari);
      return {
         kode: b.kode_pendaftar,
         nama: b.nama_mahasiswa,
         nik: b.nik,
         prodi: b.prodi_diterima ? `${b.prodi_diterima.jenjang} ${b.prodi_diterima.nama}` : "",
         jenis_program: b.jenis_program?.nama ?? "",
         status: labelStatusDaftarUlang(b.status, b.nim_dibatalkan),
         nim: b.daftar_ulang?.nim ?? "",
         tanggal_lunas: DateHelper.toISODate(b.daftar_ulang?.lunas_pada) ?? "",
      };
   });
};
