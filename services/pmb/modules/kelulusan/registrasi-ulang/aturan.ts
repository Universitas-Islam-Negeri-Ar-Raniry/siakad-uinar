import type { Prisma } from "../../../../../generated/prisma/client";
import { STATUS_DAFTAR_ULANG, type StatusDaftarUlang } from "../../daftar-ulang/aturan";

export type FilterRegistrasi = {
   id_periode_pendaftaran?: string;
   id_jenis_program?: string;
   id_program_studi?: string;
   status?: StatusDaftarUlang | "";
   search?: string;
};

export type QueryRegistrasi = { id_periode_pendaftaran?: string; id_jenis_program?: string; id_program_studi?: string; status?: string; search?: string };

export type RingkasanRegistrasi = { diterima: number; belum: number; menunggu: number; lunas: number };

const adalahStatus = (s: string): s is StatusDaftarUlang => (STATUS_DAFTAR_ULANG as string[]).includes(s);

/** Query string mengirim "" saat filter belum dipilih. */
export const filterDariQuery = (q: QueryRegistrasi): FilterRegistrasi => {
   const search = q.search?.trim();
   return {
      ...(q.id_periode_pendaftaran ? { id_periode_pendaftaran: q.id_periode_pendaftaran } : {}),
      ...(q.id_jenis_program ? { id_jenis_program: q.id_jenis_program } : {}),
      ...(q.id_program_studi ? { id_program_studi: q.id_program_studi } : {}),
      ...(q.status && adalahStatus(q.status) ? { status: q.status } : {}),
      ...(search ? { search } : {}),
   };
};

/**
 * Pendaftar yang diterima dan kelulusan jenis programnya sudah diumumkan (ditetapkan dan hari pengumuman tiba, setara
 * `statusPengumuman`). Pendaftar nonaktif ikut tampil seperti tab daftar ulang periode.
 */
export const bangunWhereRegistrasi = (f: FilterRegistrasi, hariIni: Date): Prisma.pendaftarWhereInput => {
   const where: Prisma.pendaftarWhereInput = {
      ...(f.id_periode_pendaftaran ? { id_periode_pendaftaran: f.id_periode_pendaftaran } : {}),
      pilihan_prodi_pendaftar: { some: { status_lulus: "DITERIMA", ...(f.id_program_studi ? { id_program_studi: f.id_program_studi } : {}) } },
      jenis_program_periode_pendaftaran: { kelulusan_ditetapkan_pada: { not: null }, ...(f.id_jenis_program ? { id_jenis_program: f.id_jenis_program } : {}) },
      periode_pendaftaran: { tanggal_pengumuman: { lte: hariIni } },
   };

   if (f.search) {
      const isi = { contains: f.search, mode: "insensitive" as const };
      where.OR = [
         { nama_mahasiswa: isi },
         { kode_pendaftar: isi },
         { nik: isi },
         { handphone: isi },
         { email: isi },
         { daftar_ulang_pendaftar: { nim: { contains: f.search } } },
      ];
   }

   if (f.status === "BELUM") where.daftar_ulang_pendaftar = null;
   else if (f.status === "MENUNGGU_PEMBAYARAN") where.daftar_ulang_pendaftar = { lunas_pada: null };
   else if (f.status === "LUNAS") where.daftar_ulang_pendaftar = { lunas_pada: { not: null } };

   return where;
};

export const URUTAN_REGISTRASI: Prisma.pendaftarOrderByWithRelationInput[] = [{ nama_mahasiswa: "asc" }, { id: "asc" }];

export const PESAN_LUAR_CAKUPAN = "Bukan pendaftar diterima yang sudah diumumkan.";
export const PESAN_BELUM_KONFIRMASI = "Belum mengonfirmasi daftar ulang.";

/** `dalam_cakupan` = diterima dan sudah diumumkan; baris di luar cakupan tetap dibawa agar galat memakai kode pendaftar. */
type BarisTarget = { id: string; kode: string; dikonfirmasi_pada: Date | string | null; lunas: boolean; dalam_cakupan: boolean };

/**
 * Pisahkan permintaan tandai lunas: yang diproses (urut waktu konfirmasi lalu kode, agar nomor urut NIM mengikuti
 * urutan konfirmasi), yang sudah lunas, dan yang ditolak beserta alasannya. Id yang tidak ada di `baris` dilaporkan dengan id-nya.
 */
export const pilahTargetLunas = (
   diminta: string[],
   baris: BarisTarget[],
): { proses: { id: string; kode: string }[]; sudah: number; gagal: { kode: string; pesan: string }[] } => {
   const byId = new Map(baris.map((b) => [b.id, b]));
   const siap: (BarisTarget & { waktu: number })[] = [];
   const gagal: { kode: string; pesan: string }[] = [];
   let sudah = 0;

   for (const id of new Set(diminta)) {
      const b = byId.get(id);
      if (!b) gagal.push({ kode: id, pesan: PESAN_LUAR_CAKUPAN });
      else if (!b.dalam_cakupan) gagal.push({ kode: b.kode, pesan: PESAN_LUAR_CAKUPAN });
      else if (b.lunas) sudah++;
      else if (!b.dikonfirmasi_pada) gagal.push({ kode: b.kode, pesan: PESAN_BELUM_KONFIRMASI });
      else siap.push({ ...b, waktu: new Date(b.dikonfirmasi_pada).getTime() });
   }

   siap.sort((a, b) => a.waktu - b.waktu || a.kode.localeCompare(b.kode));
   return { proses: siap.map(({ id, kode }) => ({ id, kode })), sudah, gagal };
};

/** TTL cache daftar dan ringkasan (detik). Edit pendaftar/periode tidak menghapus cache halaman ini, jadi dibuat singkat. */
export const TTL_DAFTAR = 60;

/** Kunci cache dengan tanggal Jakarta: baris yang baru diumumkan dan fase daftar ulang berganti saat lewat tengah malam. */
export const kunciCacheHarian = (key: string, hari: string): string => `${key}|${hari}`;
