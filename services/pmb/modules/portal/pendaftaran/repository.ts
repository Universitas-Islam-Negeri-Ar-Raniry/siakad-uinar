import { PrismaClient } from "../../../../../generated/prisma/client";
import type { Db } from "../../pendaftar/repository";
import { whereSyaratAdministrasi } from "../../pendaftar/berkas";

const selectPeriode = {
   id: true,
   status: true,
   tanggal_mulai: true,
   tanggal_berakhir: true,
   tanggal_akhir_finalisasi: true,
   tanggal_akhir_perbaikan_berkas: true,
   gelombang: { select: { nama: true } },
   jalur_pendaftaran: { select: { id: true, nama: true } },
   sistem_kuliah: { select: { nama: true } },
   tingkat_pend: { select: { jenjang: true } },
} as const;

export const getMilikAkunRepository = async (prisma: PrismaClient, id_auth_user: string) =>
   await prisma.pendaftar.findMany({
      where: { id_auth_user },
      select: {
         id: true,
         kode_pendaftar: true,
         nama_mahasiswa: true,
         tanggal_daftar: true,
         aktif: true,
         finalisasi_data: true,
         status_bayar_formulir: true,
         periode_pendaftaran: { select: { ...selectPeriode, khusus_klaim: true } },
         jenis_program_periode_pendaftaran: {
            select: { jumlah_pilihan_wajib: true, jenis_program: { select: { nama: true } } },
         },
      },
      orderBy: { tanggal_daftar: "desc" },
   });

/** Pendaftar milik akun beserta data untuk menentukan boleh diubah; `null` bila bukan miliknya. */
export const getAksesRepository = async (prisma: PrismaClient, id: string, id_auth_user: string) =>
   await prisma.pendaftar.findFirst({
      where: { id, id_auth_user },
      select: {
         id: true,
         nik: true,
         id_auth_user: true,
         aktif: true,
         finalisasi_data: true,
         status_bayar_formulir: true,
         id_jenis_program_periode_pendaftaran: true,
         foto_link_view: true,
         foto_link_download: true,
         foto_mime_type: true,
         foto_diperbarui: true,
         status_verifikasi_foto: true,
         catatan_verifikasi_foto: true,
         periode_pendaftaran: {
            select: { id: true, status: true, khusus_klaim: true, tanggal_berakhir: true, tanggal_akhir_finalisasi: true, tanggal_akhir_perbaikan_berkas: true },
         },
         jenis_program_periode_pendaftaran: { select: { jumlah_pilihan: true, jumlah_pilihan_wajib: true } },
      },
   });

export type AksesPendaftar = NonNullable<Awaited<ReturnType<typeof getAksesRepository>>>;

/** Periode yang dipilih saat membuat pendaftaran; `null` bila tidak ditemukan. */
export const getPeriodeRepository = async (prisma: PrismaClient, id: string) =>
   await prisma.periode_pendaftaran.findUnique({ where: { id }, select: selectPeriode });

export const getPendaftaranAkunDiPeriodeRepository = async (prisma: Db, id_auth_user: string, id_periode_pendaftaran: string) =>
   await prisma.pendaftar.findFirst({ where: { id_auth_user, id_periode_pendaftaran }, select: { id: true } });

export const getTagihanFormulirRepository = async (prisma: PrismaClient, id_pendaftar: string) =>
   await prisma.tagihan_pendaftar.findUnique({
      where: { id_pendaftar_jenis: { id_pendaftar, jenis: "FORMULIR" } },
      select: { nominal: true, batas_bayar: true, nomor_tagihan: true, lunas_pada: true },
   });

/** Nama ibu dari baris impor nasional, hanya bila data ibu belum diisi. */
export const getPrefillIbuRepository = async (prisma: PrismaClient, id_pendaftar: string) => {
   const [impor, ibu] = await Promise.all([
      prisma.peserta_lulus_nasional.findUnique({ where: { id_pendaftar }, select: { nama_ibu: true } }),
      prisma.ibu_pendaftar.count({ where: { id_pendaftar } }),
   ]);
   return impor && ibu === 0 ? { nama: impor.nama_ibu } : null;
};

export const getPilihanRepository = async (prisma: PrismaClient, id_pendaftar: string) =>
   await prisma.pilihan_prodi_pendaftar.findMany({
      where: { id_pendaftar },
      select: {
         id: true,
         pilihan_ke: true,
         id_program_studi: true,
         program_studi: { select: { id: true, nama: true, tingkat_pend: { select: { jenjang: true } } } },
      },
      orderBy: { pilihan_ke: "asc" },
   });

/** Program studi yang dibuka untuk jenis program pendaftar. */
export const getProdiTersediaRepository = async (prisma: PrismaClient, id_jenis_program_periode_pendaftaran: string) => {
   const rows = await prisma.program_studi_pendaftaran.findMany({
      where: { id_jenis_program_periode_pendaftaran },
      select: { program_studi: { select: { id: true, nama: true, tingkat_pend: { select: { jenjang: true } } } } },
      orderBy: { program_studi: { nama: "asc" } },
   });

   return rows.map((row) => row.program_studi);
};

export const getKelengkapanRepository = async (prisma: PrismaClient, id_pendaftar: string) => {
   const syaratWajib = { ...whereSyaratAdministrasi(id_pendaftar), wajib: "IYA" as const };
   const [ayah, ibu, pendidikan, pilihan, berkas_wajib, berkas_terisi, berkas_tidak_valid, foto, bayar] = await Promise.all([
      prisma.ayah_pendaftar.count({ where: { id_pendaftar } }),
      prisma.ibu_pendaftar.count({ where: { id_pendaftar } }),
      prisma.pendidikan_pendaftar.count({ where: { id_pendaftar } }),
      prisma.pilihan_prodi_pendaftar.count({ where: { id_pendaftar } }),
      prisma.syarat_pendaftaran.count({ where: syaratWajib }),
      prisma.syarat_pendaftaran.count({ where: { ...syaratWajib, berkas_pendaftar: { some: { id_pendaftar } } } }),
      prisma.berkas_pendaftar.count({
         where: { id_pendaftar, status_verifikasi: "TIDAK_VALID", syarat_pendaftaran: whereSyaratAdministrasi(id_pendaftar) },
      }),
      prisma.pendaftar.count({ where: { id: id_pendaftar, foto_link_view: { not: null } } }),
      prisma.pendaftar.count({ where: { id: id_pendaftar, status_bayar_formulir: "IYA" } }),
   ]);

   return {
      ayah: ayah > 0,
      ibu: ibu > 0,
      pendidikan: pendidikan > 0,
      jumlah_pilihan: pilihan,
      berkas_wajib,
      berkas_terisi,
      berkas_tidak_valid,
      foto: foto > 0,
      bayar_formulir: bayar > 0,
   };
};

/** Finalisasi hanya dari status belum final, agar permintaan ganda tidak menimpa apa pun. */
export const finalisasiRepository = async (prisma: PrismaClient, id: string) => {
   const { count } = await prisma.pendaftar.updateMany({
      where: { id, finalisasi_data: "TIDAK" },
      data: { finalisasi_data: "IYA" },
   });

   return count;
};

/** 100 notifikasi terbaru milik akun. Pemiliknya hanya tercatat di `payload`, jadi disaring lewat isi JSON-nya. */
export const getNotifikasiAkunRepository = async (prisma: PrismaClient, id_auth_user: string) => {
   const pendaftar = await prisma.pendaftar.findMany({ where: { id_auth_user }, select: { id: true } });
   if (pendaftar.length === 0) return [];

   return await prisma.pmb_email_outbox.findMany({
      where: { OR: pendaftar.map(({ id }) => ({ payload: { path: ["id_pendaftar"], equals: id } })) },
      orderBy: { created_at: "desc" },
      take: 100,
      select: { id: true, event_type: true, sent_at: true, failed_at: true, created_at: true },
   });
};
