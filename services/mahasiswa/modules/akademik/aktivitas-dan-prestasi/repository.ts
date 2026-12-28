import { PrismaClient } from "../../../../../generated/prisma/client";
import type { Prisma } from "../../../../../generated/prisma/client";
import type { JenisKegiatanAktivitas } from "../../../../types/jenis_kegiatan_aktivitas";
import type { StatusValidAktivitas } from "../../../../types/status_valid_aktivitas";
import type { querystring } from "../../../common/schema";
import { DateHelper } from "../../../helpers/date";

export type AktivitasPrestasiFilter = querystring & {
   id_riwayat_pendidikan: string;
};

export type AktivitasPrestasiData = {
   id_kelompok_aktivitas_mahasiswa: string;
   id_periode: number;
   nama_aktivitas: string;
   nama_aktivitas_en: string | null;
   id_tingkat_prestasi: number;
   id_peringkat_aktivitas: string | null;
   jenis_kegiatan: JenisKegiatanAktivitas;
   jabatan: string | null;
   lokasi_aktivitas: string | null;
   penyelenggara: string;
   tanggal_mulai: Date;
   tanggal_selesai: Date;
   id_jenis_dokumen_pendukung: string;
   nomor_sk: string | null;
   tanggal_sk: Date | null;
   valid: StatusValidAktivitas;
   user_modified: string;
};

export type AktivitasPrestasiCreateData = AktivitasPrestasiData & {
   id_riwayat_pendidikan: string;
   tanggal_pengajuan: Date;
};

const selectList = {
   id: true,
   nama_aktivitas: true,
   jenis_kegiatan: true,
   penyelenggara: true,
   tanggal_mulai: true,
   tanggal_selesai: true,
   tanggal_pengajuan: true,
   valid: true,
   tampil_di_skpi: true,
   keterangan: true,
   periode: { select: { nama: true } },
   kelompok_aktivitas_mahasiswa: { select: { nama: true, poin: true } },
   tingkat_prestasi: { select: { nama: true } },
} as const;

const selectDetail = {
   id: true,
   id_kelompok_aktivitas_mahasiswa: true,
   id_periode: true,
   nama_aktivitas: true,
   nama_aktivitas_en: true,
   id_tingkat_prestasi: true,
   id_peringkat_aktivitas: true,
   jenis_kegiatan: true,
   jabatan: true,
   lokasi_aktivitas: true,
   penyelenggara: true,
   tanggal_mulai: true,
   tanggal_selesai: true,
   id_jenis_dokumen_pendukung: true,
   nomor_sk: true,
   tanggal_sk: true,
   nama_dokumen_pendukung: true,
   link_dokumen_pendukung: true,
   tanggal_pengajuan: true,
   valid: true,
   tampil_di_skpi: true,
   keterangan: true,
   periode: { select: { nama: true } },
   kelompok_aktivitas_mahasiswa: {
      select: {
         nama: true,
         poin: true,
         jenis_aktivitas_mahasiswa: { select: { nama: true } },
      },
   },
   tingkat_prestasi: { select: { nama: true } },
   peringkat_aktivitas: { select: { nama: true } },
   jenis_dokumen_pendukung: { select: { nama: true } },
   penanggung_jawab_aktivitas: { select: { id: true, nip: true, nama: true } },
} as const;

const buildWhere = (filter: AktivitasPrestasiFilter): Prisma.aktivitas_prestasiWhereInput => {
   const where: Prisma.aktivitas_prestasiWhereInput = {
      id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
   };
   const keyword = filter.search?.trim();

   if (keyword) {
      where.OR = [
         { nama_aktivitas: { contains: keyword, mode: "insensitive" } },
         { penyelenggara: { contains: keyword, mode: "insensitive" } },
      ];
   }

   return where;
};

export const getRiwayatPendidikanRepository = async (prisma: PrismaClient, nim: string) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: { nim },
      select: { id: true },
   });
};

export const getAllRepository = async (prisma: PrismaClient, filter: AktivitasPrestasiFilter) => {
   const where = buildWhere(filter);

   const queries = {
      data: prisma.aktivitas_prestasi.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectList,
         orderBy: [{ id_periode: "desc" }, { tanggal_mulai: "desc" }, { nama_aktivitas: "asc" }],
      }),
      total: prisma.aktivitas_prestasi.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

/** Detail hanya dikembalikan jika aktivitas milik riwayat pendidikan mahasiswa yang login. */
export const getDetailRepository = async (prisma: PrismaClient, id: string, id_riwayat_pendidikan: string) => {
   return await prisma.aktivitas_prestasi.findFirst({
      where: { id, id_riwayat_pendidikan },
      select: selectDetail,
   });
};

/** Data minimum untuk memeriksa kepemilikan dan status validasi sebelum update/delete/upload. */
export const getStatusRepository = async (prisma: PrismaClient, id: string, id_riwayat_pendidikan: string) => {
   return await prisma.aktivitas_prestasi.findFirst({
      where: { id, id_riwayat_pendidikan },
      select: { id: true, valid: true, link_dokumen_pendukung: true },
   });
};

export type DokumenPendukungData = {
   nama_dokumen_pendukung: string;
   link_dokumen_pendukung: string;
   valid: StatusValidAktivitas;
   user_modified: string;
};

export const uploadDokumenRepository = async (prisma: PrismaClient, id: string, payload: DokumenPendukungData) => {
   return await prisma.aktivitas_prestasi.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
      select: { id: true, nama_dokumen_pendukung: true, link_dokumen_pendukung: true },
   });
};

/**
 * Pilihan untuk form aktivitas & prestasi. Kelompok aktivitas hanya yang aktif dan bukan kampus merdeka
 * (aktivitas MBKM punya modul sendiri), sesuai validasi saat simpan. Periode tanpa semester pendek
 * seperti di admin kemahasiswaan.
 */
export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      kelompok_aktivitas_mahasiswa: prisma.kelompok_aktivitas_mahasiswa.findMany({
         where: {
            aktif: "IYA",
            jenis_aktivitas_mahasiswa: { untuk_kampus_merdeka: false },
         },
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
            poin: true,
            jenis_aktivitas_mahasiswa: { select: { nama: true } },
         },
      }),
      tingkat_prestasi: prisma.tingkat_prestasi.findMany({
         orderBy: { id: "asc" },
         select: { id: true, nama: true },
      }),
      peringkat_aktivitas: prisma.peringkat_aktivitas.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      jenis_dokumen_pendukung: prisma.jenis_dokumen_pendukung.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      periode: prisma.periode
         .findMany({
            orderBy: { id_periode: "desc" },
            select: { id_periode: true, nama: true },
         })
         .then((items) => items.filter((e) => !String(e.id_periode).endsWith("3"))),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

/** Data referensi untuk validasi payload, diambil sekaligus. */
export const getReferensiRepository = async (
   prisma: PrismaClient,
   id_periode: number,
   id_kelompok_aktivitas_mahasiswa: string,
   id_tingkat_prestasi: number,
   id_peringkat_aktivitas: string | null,
   id_jenis_dokumen_pendukung: string,
) => {
   const [periode, kelompokAktivitas, tingkatPrestasi, peringkatAktivitas, jenisDokumen] = await Promise.all([
      prisma.periode.findUnique({
         where: { id_periode },
         select: { id_periode: true },
      }),
      prisma.kelompok_aktivitas_mahasiswa.findUnique({
         where: { id: id_kelompok_aktivitas_mahasiswa },
         select: {
            id: true,
            aktif: true,
            jenis_aktivitas_mahasiswa: { select: { untuk_kampus_merdeka: true } },
         },
      }),
      prisma.tingkat_prestasi.findUnique({
         where: { id: id_tingkat_prestasi },
         select: { id: true },
      }),
      id_peringkat_aktivitas
         ? prisma.peringkat_aktivitas.findUnique({
              where: { id: id_peringkat_aktivitas },
              select: { id: true },
           })
         : Promise.resolve(null),
      prisma.jenis_dokumen_pendukung.findUnique({
         where: { id: id_jenis_dokumen_pendukung },
         select: { id: true },
      }),
   ]);

   return { periode, kelompokAktivitas, tingkatPrestasi, peringkatAktivitas, jenisDokumen };
};

export const createRepository = async (prisma: PrismaClient, payload: AktivitasPrestasiCreateData) => {
   return await prisma.aktivitas_prestasi.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: { id: true },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: AktivitasPrestasiData) => {
   return await prisma.aktivitas_prestasi.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
      select: { id: true },
   });
};

/** Penanggung jawab ikut dihapus karena relasinya tidak memakai cascade. */
export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.$transaction(async (tx) => {
      await tx.penanggung_jawab_aktivitas.deleteMany({
         where: { id_aktivitas_prestasi: id },
      });

      await tx.aktivitas_prestasi.delete({
         where: { id },
      });
   });
};
