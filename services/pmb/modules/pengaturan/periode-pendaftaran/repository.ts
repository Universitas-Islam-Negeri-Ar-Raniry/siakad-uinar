import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { IyaTidak } from "../../../../types/iya_tidak";
import { PeriodePendaftaranPayload } from "../../../../types/periode_pendaftaran";

// khusus_klaim opsional: bila tidak dikirim, create memakai default DB (TIDAK) dan update membiarkan nilai lama.
export type PeriodePendaftaranDataPayload = Omit<PeriodePendaftaranPayload, "create_at" | "update_at" | "khusus_klaim"> & { khusus_klaim?: IyaTidak };

export type JenisProgramInput = {
   id_jenis_program: string;
   jumlah_pilihan: number;
   jumlah_pilihan_wajib: number;
};

/** Data relasi yang disimpan bersama periode pendaftaran. */
export type RelasiInput = {
   jenisProgram: JenisProgramInput[];
};

const selectFields = {
   id: true,
   id_periode: true,
   id_gelombang: true,
   id_jalur_pendaftaran: true,
   id_sistem_kuliah: true,
   id_tingkat_pend: true,
   status: true,
   proses_seleksi: true,
   tanggal_mulai: true,
   tanggal_berakhir: true,
   tanggal_akhir_finalisasi: true,
   tanggal_awal_daftar_ulang: true,
   tanggal_akhir_daftar_ulang: true,
   tanggal_akhir_perbaikan_berkas: true,
   tanggal_pengumuman: true,
   buka_kip_kuliah: true,
   buka_beasiswa: true,
   buka_konsentrasi: true,
   periode_pembayaran: true,
   berbayar: true,
   khusus_klaim: true,
   konsentrasi: true,
   penilaian_rapor: true,
   prefik_kode_pendaftar: true,
   jumlah_kode_pendaftar: true,
   periode: { select: { id_periode: true, nama: true } },
   gelombang: { select: { id: true, nama: true } },
   jalur_pendaftaran: { select: { id: true, nama: true, jenis_pendaftaran: { select: { id: true, nama: true } } } },
   sistem_kuliah: { select: { id: true, nama: true } },
   tingkat_pend: { select: { id: true, jenjang: true, keterangan: true } },
   jenis_program_periode_pendaftaran: {
      select: {
         id: true,
         id_jenis_program: true,
         jumlah_pilihan: true,
         jumlah_pilihan_wajib: true,
         jenis_program: { select: { id: true, kode: true, nama: true } },
      },
      orderBy: { jenis_program: { nama: "asc" } },
   },
   syarat_pendaftaran: {
      select: {
         id: true,
         id_jenis_syarat_seleksi: true,
         id_syarat_seleksi: true,
         wajib: true,
         jenis_syarat_seleksi: { select: { id: true, kode: true, nama: true } },
         syarat_seleksi: { select: { id: true, kode: true, nama: true } },
      },
      orderBy: [
         { jenis_syarat_seleksi: { nama: "asc" } },
         { syarat_seleksi: { nama: "asc" } },
      ] as Prisma.syarat_pendaftaranOrderByWithRelationInput[],
   },
   seleksi_pendaftaran: {
      select: {
         id: true,
         id_jenis_seleksi: true,
         urutan: true,
         persentase: true,
         jenis_seleksi: { select: { id: true, kode: true, nama: true } },
      },
      orderBy: { urutan: "asc" },
   },
} as const;

/** Pencarian berdasarkan nama periode, gelombang, atau jalur pendaftaran (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.periode_pendaftaranWhereInput => {
   if (!search) return {};

   return {
      OR: [
         { periode: { nama: { contains: search, mode: "insensitive" } } },
         { gelombang: { nama: { contains: search, mode: "insensitive" } } },
         { jalur_pendaftaran: { nama: { contains: search, mode: "insensitive" } } },
      ],
   };
};

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search?: string;
   },
) => {
   const where = buildWhere(filter.search);

   const queries = {
      data: prisma.periode_pendaftaran.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: [{ id_periode: "desc" }, { tanggal_mulai: "desc" }],
      }),
      total: prisma.periode_pendaftaran.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

type Tx = Prisma.TransactionClient;

const createRelasi = async (tx: Tx, id_periode_pendaftaran: string, relasi: RelasiInput, now: Date, user_modified?: string | null) => {
   const meta = { id_periode_pendaftaran, create_at: now, user_modified };

   if (relasi.jenisProgram.length > 0) {
      await tx.jenis_program_periode_pendaftaran.createMany({
         data: relasi.jenisProgram.map((item) => ({ ...item, ...meta })),
      });
   }
};

/**
 * Relasi disinkronkan terhadap daftar yang dikirim. Kuncinya kolom yang unik per periode pendaftaran
 * (`id_jenis_program`):
 * - baris yang tidak ada di daftar dihapus,
 * - sisanya diperbarui bila sudah ada, atau ditambahkan bila belum.
 * Upsert dikirim lewat Promise.all; di dalam interactive transaction Prisma tetap menjalankannya
 * pada koneksi transaksi yang sama.
 */
const syncRelasi = async (tx: Tx, id_periode_pendaftaran: string, relasi: RelasiInput, now: Date, user_modified?: string | null) => {
   const updateMeta = { update_at: now, user_modified };
   const createMeta = { id_periode_pendaftaran, create_at: now, user_modified };

   await tx.jenis_program_periode_pendaftaran.deleteMany({
      where: { id_periode_pendaftaran, id_jenis_program: { notIn: relasi.jenisProgram.map((item) => item.id_jenis_program) } },
   });

   await Promise.all(
      relasi.jenisProgram.map(({ id_jenis_program, ...data }) =>
         tx.jenis_program_periode_pendaftaran.upsert({
            where: { id_periode_pendaftaran_id_jenis_program: { id_periode_pendaftaran, id_jenis_program } },
            update: { ...data, ...updateMeta },
            create: { id_jenis_program, ...data, ...createMeta },
         }),
      ),
   );
};

export const createRepository = async (prisma: PrismaClient, payload: PeriodePendaftaranDataPayload, relasi: RelasiInput) => {
   return await prisma.$transaction(async (tx) => {
      const now = DateHelper.now();

      const periodePendaftaran = await tx.periode_pendaftaran.create({
         data: { ...payload, create_at: now },
      });

      await createRelasi(tx, periodePendaftaran.id, relasi, now, payload.user_modified);

      return periodePendaftaran;
   });
};

export const updateRepository = async (
   prisma: PrismaClient,
   id_periode_pendaftaran: string,
   payload: PeriodePendaftaranDataPayload,
   relasi: RelasiInput,
) => {
   return await prisma.$transaction(async (tx) => {
      const now = DateHelper.now();

      const periodePendaftaran = await tx.periode_pendaftaran.update({
         where: { id: id_periode_pendaftaran },
         data: { ...payload, update_at: now },
      });

      await syncRelasi(tx, id_periode_pendaftaran, relasi, now, payload.user_modified);

      return periodePendaftaran;
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_periode_pendaftaran: string) => {
   return await prisma.$transaction(async (tx) => {
      // Tarif formulir, program studi, komposisi seleksi, dan jadwal seleksi merujuk jenis program periode, jadi dihapus lebih dulu.
      await Promise.all([
         tx.jadwal_seleksi_pendaftaran.deleteMany({ where: { id_periode_pendaftaran } }),
         tx.tarif_formulir.deleteMany({ where: { id_periode_pendaftaran } }),
         tx.program_studi_pendaftaran.deleteMany({ where: { id_periode_pendaftaran } }),
         tx.komposisi_seleksi_pendaftaran.deleteMany({ where: { id_periode_pendaftaran } }),
      ]);

      await Promise.all([
         tx.jenis_program_periode_pendaftaran.deleteMany({ where: { id_periode_pendaftaran } }),
         tx.syarat_pendaftaran.deleteMany({ where: { id_periode_pendaftaran } }),
         tx.seleksi_pendaftaran.deleteMany({ where: { id_periode_pendaftaran } }),
         tx.kuesioner_pendaftaran.deleteMany({ where: { id_periode_pendaftaran } }),
      ]);

      return await tx.periode_pendaftaran.delete({
         where: { id: id_periode_pendaftaran },
      });
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_periode_pendaftaran: string) => {
   return await prisma.periode_pendaftaran.findUnique({
      where: { id: id_periode_pendaftaran },
      select: selectFields,
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const [
      periode,
      gelombang,
      jalur_pendaftaran,
      sistem_kuliah,
      tingkat_pend,
      jenis_program,
      syarat_seleksi,
      jenis_seleksi,
      program_studi,
      ruang_kuliah,
      komposisi_seleksi,
      jenis_syarat_seleksi,
      kuesioner_pmb,
   ] = await Promise.all([
      prisma.periode.findMany({
         orderBy: { id_periode: "desc" },
         select: { id_periode: true, nama: true },
      }),
      prisma.gelombang.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      prisma.jalur_pendaftaran.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      prisma.sistem_kuliah.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      prisma.tingkat_pend.findMany({
         orderBy: { jenjang: "asc" },
         select: { id: true, jenjang: true, keterangan: true },
      }),
      prisma.jenis_program.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, kode: true, nama: true },
      }),
      prisma.syarat_seleksi.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, kode: true, nama: true },
      }),
      prisma.jenis_seleksi.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, kode: true, nama: true },
      }),
      prisma.program_studi.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            kode: true,
            nama: true,
            id_jenjang_pend: true,
            nomor_urut: true,
            tingkat_pend: { select: { jenjang: true } },
            fakultas: { select: { kode: true } },
         },
      }),
      prisma.ruang_kuliah.findMany({
         orderBy: { kode: "asc" },
         select: { id: true, kode: true, nama: true, kapasitas: true },
      }),
      prisma.komposisi_seleksi.findMany({
         orderBy: { kode: "asc" },
         select: { id: true, kode: true, nama: true },
      }),
      prisma.jenis_syarat_seleksi.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, kode: true, nama: true },
      }),
      prisma.kuesioner_pmb.findMany({
         orderBy: { kode: "asc" },
         select: { id: true, kode: true, pertanyaan: true, jenis_pertanyaan: true, wajib: true },
      }),
   ]);

   return {
      periode,
      gelombang,
      jalur_pendaftaran,
      sistem_kuliah,
      tingkat_pend,
      jenis_program,
      syarat_seleksi,
      jenis_seleksi,
      program_studi,
      ruang_kuliah,
      komposisi_seleksi,
      jenis_syarat_seleksi,
      kuesioner_pmb,
   };
};

export type JenisProgramPeriodePendaftaranDataPayload = JenisProgramInput & {
   id_periode_pendaftaran: string;
   user_modified?: string | null;
};

const jenisProgramSelectFields = {
   id: true,
   id_periode_pendaftaran: true,
   id_jenis_program: true,
   jumlah_pilihan: true,
   jumlah_pilihan_wajib: true,
   jenis_program: { select: { id: true, kode: true, nama: true } },
} as const;

/** Data jenis program milik satu periode pendaftaran, dengan pencarian kode/nama jenis program. */
const buildJenisProgramWhere = (id_periode_pendaftaran: string, search?: string): Prisma.jenis_program_periode_pendaftaranWhereInput => {
   if (!search) return { id_periode_pendaftaran };

   return {
      id_periode_pendaftaran,
      OR: [
         { jenis_program: { kode: { contains: search, mode: "insensitive" } } },
         { jenis_program: { nama: { contains: search, mode: "insensitive" } } },
      ],
   };
};

export const getAllJenisProgramRepository = async (
   prisma: PrismaClient,
   filter: {
      id_periode_pendaftaran: string;
      search?: string;
   },
) => {
   const where = buildJenisProgramWhere(filter.id_periode_pendaftaran, filter.search);

   const queries = {
      data: prisma.jenis_program_periode_pendaftaran.findMany({
         where,
         select: jenisProgramSelectFields,
         orderBy: { jenis_program: { nama: "asc" } },
      }),
      total: prisma.jenis_program_periode_pendaftaran.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailJenisProgramRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.jenis_program_periode_pendaftaran.findUnique({
      where: { id },
      select: jenisProgramSelectFields,
   });
};

/** Jenis program yang sudah terdaftar pada periode pendaftaran. */
export const isJenisProgramTerdaftarRepository = async (prisma: PrismaClient, id_periode_pendaftaran: string, id_jenis_program: string) => {
   const total = await prisma.jenis_program_periode_pendaftaran.count({ where: { id_periode_pendaftaran, id_jenis_program } });

   return total > 0;
};

/** Menyimpan beberapa jenis program sekaligus; semua gagal bila salah satu melanggar constraint. */
export const createManyJenisProgramRepository = async (prisma: PrismaClient, payloads: JenisProgramPeriodePendaftaranDataPayload[]) => {
   const now = DateHelper.now();

   return await prisma.$transaction(
      payloads.map((payload) => prisma.jenis_program_periode_pendaftaran.create({ data: { ...payload, create_at: now } })),
   );
};

/** Mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
export const updateJenisProgramRepository = async (
   prisma: PrismaClient,
   id: string,
   payload: JenisProgramPeriodePendaftaranDataPayload,
) => {
   const { count } = await prisma.jenis_program_periode_pendaftaran.updateMany({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteJenisProgramRepository = async (prisma: PrismaClient, id: string) => {
   const { count } = await prisma.jenis_program_periode_pendaftaran.deleteMany({
      where: { id },
   });

   return count;
};

export type TarifFormulirDataPayload = {
   id_periode_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   nominal: number;
   tanggal_akhir: Date;
   user_modified?: string | null;
};

const tarifFormulirSelectFields = {
   id: true,
   id_periode_pendaftaran: true,
   id_jenis_program_periode_pendaftaran: true,
   nominal: true,
   tanggal_akhir: true,
   jenis_program_periode_pendaftaran: {
      select: {
         id: true,
         id_jenis_program: true,
         jenis_program: { select: { id: true, kode: true, nama: true } },
      },
   },
} as const;

export const getAllTarifFormulirRepository = async (prisma: PrismaClient, filter: { id_periode_pendaftaran: string }) => {
   const where: Prisma.tarif_formulirWhereInput = { id_periode_pendaftaran: filter.id_periode_pendaftaran };

   const queries = {
      data: prisma.tarif_formulir.findMany({
         where,
         select: tarifFormulirSelectFields,
         orderBy: { jenis_program_periode_pendaftaran: { jenis_program: { nama: "asc" } } },
      }),
      total: prisma.tarif_formulir.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailTarifFormulirRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.tarif_formulir.findUnique({
      where: { id },
      select: tarifFormulirSelectFields,
   });
};

/** Memastikan jenis program yang dipilih memang terdaftar pada periode pendaftaran yang sama. */
export const isJenisProgramInPeriodeRepository = async (
   prisma: PrismaClient,
   id_jenis_program_periode_pendaftaran: string,
   id_periode_pendaftaran: string,
) => {
   const total = await prisma.jenis_program_periode_pendaftaran.count({
      where: { id: id_jenis_program_periode_pendaftaran, id_periode_pendaftaran },
   });

   return total > 0;
};

/** Jenis program periode yang sudah memiliki tarif formulir. */
export const isTarifFormulirExistsRepository = async (prisma: PrismaClient, id_jenis_program_periode_pendaftaran: string) => {
   const total = await prisma.tarif_formulir.count({ where: { id_jenis_program_periode_pendaftaran } });

   return total > 0;
};

/** Menyimpan beberapa tarif formulir sekaligus; semua gagal bila salah satu melanggar constraint. */
export const createManyTarifFormulirRepository = async (prisma: PrismaClient, payloads: TarifFormulirDataPayload[]) => {
   const now = DateHelper.now();

   return await prisma.$transaction(payloads.map((payload) => prisma.tarif_formulir.create({ data: { ...payload, create_at: now } })));
};

/** Mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
export const updateTarifFormulirRepository = async (prisma: PrismaClient, id: string, payload: TarifFormulirDataPayload) => {
   const { count } = await prisma.tarif_formulir.updateMany({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteTarifFormulirRepository = async (prisma: PrismaClient, id: string) => {
   const { count } = await prisma.tarif_formulir.deleteMany({
      where: { id },
   });

   return count;
};

export type ProgramStudiPendaftaranDataPayload = {
   id_periode_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   id_program_studi: string;
   kuota: number | null;
   prefix_nim: number;
   jumlah_urut_nim: number;
   user_modified?: string | null;
};

const programStudiPendaftaranSelectFields = {
   id: true,
   id_periode_pendaftaran: true,
   id_jenis_program_periode_pendaftaran: true,
   id_program_studi: true,
   kuota: true,
   prefix_nim: true,
   jumlah_urut_nim: true,
   program_studi: { select: { id: true, kode: true, nama: true, tingkat_pend: { select: { jenjang: true } } } },
   jenis_program_periode_pendaftaran: {
      select: {
         id: true,
         id_jenis_program: true,
         jenis_program: { select: { id: true, kode: true, nama: true } },
      },
   },
} as const;

export const getAllProgramStudiPendaftaranRepository = async (prisma: PrismaClient, filter: { id_periode_pendaftaran: string }) => {
   const where: Prisma.program_studi_pendaftaranWhereInput = { id_periode_pendaftaran: filter.id_periode_pendaftaran };

   const queries = {
      data: prisma.program_studi_pendaftaran.findMany({
         where,
         select: programStudiPendaftaranSelectFields,
         orderBy: [{ jenis_program_periode_pendaftaran: { jenis_program: { nama: "asc" } } }, { program_studi: { nama: "asc" } }],
      }),
      total: prisma.program_studi_pendaftaran.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailProgramStudiPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.program_studi_pendaftaran.findUnique({
      where: { id },
      select: programStudiPendaftaranSelectFields,
   });
};

/** Memastikan jenjang program studi (`id_jenjang_pend`) sama dengan tingkat pendidikan periode (`id_tingkat_pend`). */
/** Apakah prodi sudah terdaftar untuk jenis program yang sama pada periode ini (baris `excludeId` diabaikan). */
export const isProgramStudiTerdaftarRepository = async (
   prisma: PrismaClient,
   filter: { id_periode_pendaftaran: string; id_jenis_program_periode_pendaftaran: string; id_program_studi: string; excludeId?: string },
) => {
   const total = await prisma.program_studi_pendaftaran.count({
      where: {
         id_periode_pendaftaran: filter.id_periode_pendaftaran,
         id_jenis_program_periode_pendaftaran: filter.id_jenis_program_periode_pendaftaran,
         id_program_studi: filter.id_program_studi,
         ...(filter.excludeId ? { NOT: { id: filter.excludeId } } : {}),
      },
   });

   return total > 0;
};

export const isProgramStudiJenjangSesuaiRepository = async (
   prisma: PrismaClient,
   id_program_studi: string,
   id_periode_pendaftaran: string,
) => {
   const total = await prisma.program_studi.count({
      where: {
         id: id_program_studi,
         tingkat_pend: { periode_pendaftaran: { some: { id: id_periode_pendaftaran } } },
      },
   });

   return total > 0;
};

/** `id_program_studi` yang tersimpan pada data program studi pendaftaran; `null` jika id tidak ditemukan. */
export const getIdProgramStudiOfPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   const data = await prisma.program_studi_pendaftaran.findUnique({
      where: { id },
      select: { id_program_studi: true },
   });

   return data?.id_program_studi ?? null;
};

/** Menyimpan beberapa program studi sekaligus; semua gagal bila salah satu melanggar constraint. */
export const createManyProgramStudiPendaftaranRepository = async (prisma: PrismaClient, payloads: ProgramStudiPendaftaranDataPayload[]) => {
   const now = DateHelper.now();

   return await prisma.$transaction(
      payloads.map((payload) => prisma.program_studi_pendaftaran.create({ data: { ...payload, create_at: now } })),
   );
};

/** Mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
export const updateProgramStudiPendaftaranRepository = async (
   prisma: PrismaClient,
   id: string,
   payload: ProgramStudiPendaftaranDataPayload,
) => {
   const { count } = await prisma.program_studi_pendaftaran.updateMany({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteProgramStudiPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   const { count } = await prisma.program_studi_pendaftaran.deleteMany({
      where: { id },
   });

   return count;
};

export type SeleksiPendaftaranDataPayload = {
   id_periode_pendaftaran: string;
   id_jenis_seleksi: string;
   urutan: number;
   persentase: number;
   user_modified?: string | null;
};

const seleksiPendaftaranSelectFields = {
   id: true,
   id_periode_pendaftaran: true,
   id_jenis_seleksi: true,
   urutan: true,
   persentase: true,
   jenis_seleksi: { select: { id: true, kode: true, nama: true, menggunakan_ruangan: true } },
   _count: { select: { jadwal_seleksi_pendaftaran: true } },
} as const;

export const getAllSeleksiPendaftaranRepository = async (prisma: PrismaClient, filter: { id_periode_pendaftaran: string }) => {
   const where: Prisma.seleksi_pendaftaranWhereInput = { id_periode_pendaftaran: filter.id_periode_pendaftaran };

   const queries = {
      data: prisma.seleksi_pendaftaran.findMany({
         where,
         select: seleksiPendaftaranSelectFields,
         orderBy: [{ urutan: "asc" }],
      }),
      total: prisma.seleksi_pendaftaran.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailSeleksiPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.seleksi_pendaftaran.findUnique({
      where: { id },
      select: seleksiPendaftaranSelectFields,
   });
};

/** Seleksi lain pada periode yang sama (baris `excludeId` diabaikan), untuk validasi jenis, urutan, dan total persentase. */
export const getSeleksiPendaftaranLainRepository = async (prisma: PrismaClient, id_periode_pendaftaran: string, excludeId?: string) => {
   return await prisma.seleksi_pendaftaran.findMany({
      where: { id_periode_pendaftaran, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
      select: { id_jenis_seleksi: true, urutan: true, persentase: true },
   });
};

/** Menyimpan beberapa tahapan seleksi sekaligus; semua gagal bila salah satu melanggar constraint. */
export const createManySeleksiPendaftaranRepository = async (prisma: PrismaClient, payloads: SeleksiPendaftaranDataPayload[]) => {
   const now = DateHelper.now();

   return await prisma.$transaction(payloads.map((payload) => prisma.seleksi_pendaftaran.create({ data: { ...payload, create_at: now } })));
};

/** Mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
export const updateSeleksiPendaftaranRepository = async (prisma: PrismaClient, id: string, payload: SeleksiPendaftaranDataPayload) => {
   const { count } = await prisma.seleksi_pendaftaran.updateMany({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/**
 * Jadwal milik tahapan seleksi ikut dihapus karena tidak berarti tanpa tahapannya.
 * Mengembalikan jumlah baris seleksi yang dihapus (0 jika id tidak ditemukan).
 */
export const deleteSeleksiPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.$transaction(async (tx) => {
      await tx.jadwal_seleksi_pendaftaran.deleteMany({ where: { id_seleksi_pendaftaran: id } });

      const { count } = await tx.seleksi_pendaftaran.deleteMany({ where: { id } });

      return count;
   });
};

export type JadwalSeleksiPendaftaranDataPayload = {
   id_periode_pendaftaran: string;
   id_seleksi_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   tanggal_mulai: Date;
   tanggal_selesai: Date;
   jam_mulai: Date;
   jam_selesai: Date;
   user_modified?: string | null;
};

export const jadwalSeleksiPendaftaranSelectFields = {
   id: true,
   id_periode_pendaftaran: true,
   id_seleksi_pendaftaran: true,
   id_jenis_program_periode_pendaftaran: true,
   tanggal_mulai: true,
   tanggal_selesai: true,
   jam_mulai: true,
   jam_selesai: true,
   seleksi_pendaftaran: {
      select: {
         id: true,
         urutan: true,
         persentase: true,
         jenis_seleksi: { select: { id: true, kode: true, nama: true, menggunakan_ruangan: true } },
      },
   },
   jenis_program_periode_pendaftaran: {
      select: { id: true, jenis_program: { select: { id: true, kode: true, nama: true } } },
   },
   ruang_jadwal_seleksi: { select: { ruang_kuliah: { select: { kode: true, nama: true } } }, orderBy: { urutan: "asc" } },
   _count: { select: { ruang_jadwal_seleksi: true } },
} as const;

/** Ruang jadwal (dikelola di halaman Ruang & Peserta) digabung ", " sesuai urutan pengisian; null bila belum ada. */
export const denganRuang = <T extends { ruang_jadwal_seleksi: { ruang_kuliah: { kode: string; nama: string | null } }[] }>(rows: T[]) =>
   rows.map(({ ruang_jadwal_seleksi, ...row }) => ({
      ...row,
      ruang: ruang_jadwal_seleksi.map((r) => r.ruang_kuliah.nama ?? r.ruang_kuliah.kode).join(", ") || null,
   }));

/**
 * Jumlah peserta yang sudah ditempatkan di ruang ditambah baris nilai pada jadwal yang cocok dengan `where`; dipakai
 * menolak hapus/ganti jadwal. Nilai ikut dihitung karena hapus jadwal menghapus nilainya (FK cascade).
 */
export const jumlahPesertaJadwalRepository = async (prisma: PrismaClient, where: Prisma.jadwal_seleksi_pendaftaranWhereInput) => {
   const [peserta, nilai] = await Promise.all([
      prisma.peserta_ruang_seleksi.count({ where: { ruang_jadwal_seleksi: { jadwal_seleksi_pendaftaran: where } } }),
      prisma.nilai_seleksi_pendaftar.count({ where: { jadwal_seleksi_pendaftaran: where } }),
   ]);
   return peserta + nilai;
};

export const PESAN_JADWAL_PUNYA_PESERTA = "Jadwal sudah punya peserta di ruang atau nilai.";

/** Urutan tampil: tahapan seleksi, jenis program, lalu waktu mulai. */
export const jadwalSeleksiPendaftaranOrderBy: Prisma.jadwal_seleksi_pendaftaranOrderByWithRelationInput[] = [
   { seleksi_pendaftaran: { urutan: "asc" } },
   { jenis_program_periode_pendaftaran: { jenis_program: { nama: "asc" } } },
   { tanggal_mulai: "asc" },
   { jam_mulai: "asc" },
];

export const getAllJadwalSeleksiPendaftaranRepository = async (prisma: PrismaClient, filter: { id_periode_pendaftaran: string }) => {
   const where: Prisma.jadwal_seleksi_pendaftaranWhereInput = { id_periode_pendaftaran: filter.id_periode_pendaftaran };

   const [data, total] = await Promise.all([
      prisma.jadwal_seleksi_pendaftaran.findMany({
         where,
         select: jadwalSeleksiPendaftaranSelectFields,
         orderBy: jadwalSeleksiPendaftaranOrderBy,
      }),
      prisma.jadwal_seleksi_pendaftaran.count({ where }),
   ]);

   return { data: await denganRuang(data), total };
};

export const getDetailJadwalSeleksiPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   const row = await prisma.jadwal_seleksi_pendaftaran.findUnique({
      where: { id },
      select: jadwalSeleksiPendaftaranSelectFields,
   });

   return row ? denganRuang([row])[0] : null;
};

/**
 * Id tahapan seleksi dan jenis program yang terdaftar pada periode, untuk memastikan jadwal tidak merujuk periode lain;
 * serta id tahapan seleksi yang sudah punya jadwal (tidak termasuk jadwal `exclude_id`, yaitu jadwal yang sedang diubah).
 */
export const getReferensiJadwalSeleksiRepository = async (prisma: PrismaClient, id_periode_pendaftaran: string, exclude_id?: string) => {
   const [seleksi, jenisProgram, terjadwal] = await Promise.all([
      prisma.seleksi_pendaftaran.findMany({ where: { id_periode_pendaftaran }, select: { id: true } }),
      prisma.jenis_program_periode_pendaftaran.findMany({ where: { id_periode_pendaftaran }, select: { id: true } }),
      prisma.jadwal_seleksi_pendaftaran.findMany({
         where: { id_periode_pendaftaran, ...(exclude_id ? { id: { not: exclude_id } } : {}) },
         select: { id_seleksi_pendaftaran: true, id_jenis_program_periode_pendaftaran: true },
      }),
   ]);

   return {
      seleksi: new Set(seleksi.map((item) => item.id)),
      jenisProgram: new Set(jenisProgram.map((item) => item.id)),
      seleksiTerjadwal: new Set(terjadwal.map((item) => `${item.id_seleksi_pendaftaran}|${item.id_jenis_program_periode_pendaftaran}`)),
   };
};

/** Menyimpan beberapa jadwal sekaligus; semua gagal bila salah satu melanggar constraint. */
export const createManyJadwalSeleksiPendaftaranRepository = async (
   prisma: PrismaClient,
   payloads: JadwalSeleksiPendaftaranDataPayload[],
) => {
   const now = DateHelper.now();

   return await prisma.$transaction(
      payloads.map((payload) => prisma.jadwal_seleksi_pendaftaran.create({ data: { ...payload, create_at: now } })),
   );
};

/** Mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
export const updateJadwalSeleksiPendaftaranRepository = async (
   prisma: PrismaClient,
   id: string,
   payload: JadwalSeleksiPendaftaranDataPayload,
) => {
   const { count } = await prisma.jadwal_seleksi_pendaftaran.updateMany({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteJadwalSeleksiPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   const { count } = await prisma.jadwal_seleksi_pendaftaran.deleteMany({
      where: { id },
   });

   return count;
};

export type KomposisiSeleksiPendaftaranDataPayload = {
   id_periode_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   id_komposisi_seleksi: string;
   id_jenis_seleksi: string;
   user_modified?: string | null;
};

const komposisiSeleksiPendaftaranSelectFields = {
   id: true,
   id_periode_pendaftaran: true,
   id_jenis_program_periode_pendaftaran: true,
   id_komposisi_seleksi: true,
   id_jenis_seleksi: true,
   jenis_program_periode_pendaftaran: {
      select: {
         id: true,
         id_jenis_program: true,
         jenis_program: { select: { id: true, kode: true, nama: true } },
      },
   },
   komposisi_seleksi: { select: { id: true, kode: true, nama: true } },
   jenis_seleksi: { select: { id: true, kode: true, nama: true } },
} as const;

export const getAllKomposisiSeleksiPendaftaranRepository = async (prisma: PrismaClient, filter: { id_periode_pendaftaran: string }) => {
   const where: Prisma.komposisi_seleksi_pendaftaranWhereInput = { id_periode_pendaftaran: filter.id_periode_pendaftaran };

   const queries = {
      data: prisma.komposisi_seleksi_pendaftaran.findMany({
         where,
         select: komposisiSeleksiPendaftaranSelectFields,
         orderBy: [
            { jenis_program_periode_pendaftaran: { jenis_program: { nama: "asc" } } },
            { komposisi_seleksi: { kode: "asc" } },
            { jenis_seleksi: { nama: "asc" } },
         ],
      }),
      total: prisma.komposisi_seleksi_pendaftaran.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailKomposisiSeleksiPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.komposisi_seleksi_pendaftaran.findUnique({
      where: { id },
      select: komposisiSeleksiPendaftaranSelectFields,
   });
};

/** Mengecek kombinasi jenis program + komposisi seleksi + jenis seleksi yang sama pada periode (baris `excludeId` diabaikan). */
export const isKomposisiSeleksiPendaftaranExistsRepository = async (
   prisma: PrismaClient,
   payload: Pick<
      KomposisiSeleksiPendaftaranDataPayload,
      "id_periode_pendaftaran" | "id_jenis_program_periode_pendaftaran" | "id_komposisi_seleksi" | "id_jenis_seleksi"
   >,
   excludeId?: string,
) => {
   const total = await prisma.komposisi_seleksi_pendaftaran.count({
      where: {
         id_periode_pendaftaran: payload.id_periode_pendaftaran,
         id_jenis_program_periode_pendaftaran: payload.id_jenis_program_periode_pendaftaran,
         id_komposisi_seleksi: payload.id_komposisi_seleksi,
         id_jenis_seleksi: payload.id_jenis_seleksi,
         ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
   });

   return total > 0;
};

/** Menyimpan beberapa komposisi seleksi sekaligus; semua gagal bila salah satu melanggar constraint. */
export const createManyKomposisiSeleksiPendaftaranRepository = async (
   prisma: PrismaClient,
   payloads: KomposisiSeleksiPendaftaranDataPayload[],
) => {
   const now = DateHelper.now();

   return await prisma.$transaction(
      payloads.map((payload) => prisma.komposisi_seleksi_pendaftaran.create({ data: { ...payload, create_at: now } })),
   );
};

/**
 * Menyamakan isi satu kelompok (periode + jenis program + jenis seleksi) dengan daftar komposisi:
 * komposisi yang tidak ada di daftar dihapus, yang belum terdaftar ditambahkan. Satu transaksi.
 */
export const syncKelompokKomposisiSeleksiPendaftaranRepository = async (
   prisma: PrismaClient,
   kelompok: Pick<
      KomposisiSeleksiPendaftaranDataPayload,
      "id_periode_pendaftaran" | "id_jenis_program_periode_pendaftaran" | "id_jenis_seleksi" | "user_modified"
   >,
   idKomposisiSeleksi: string[],
) => {
   const { user_modified, ...where } = kelompok;

   return await prisma.$transaction(async (tx) => {
      const { count: deleted } = await tx.komposisi_seleksi_pendaftaran.deleteMany({
         where: { ...where, id_komposisi_seleksi: { notIn: idKomposisiSeleksi } },
      });

      const existing = await tx.komposisi_seleksi_pendaftaran.findMany({
         where: { ...where, id_komposisi_seleksi: { in: idKomposisiSeleksi } },
         select: { id_komposisi_seleksi: true },
      });
      const terdaftar = new Set(existing.map((item) => item.id_komposisi_seleksi));
      const baru = idKomposisiSeleksi.filter((id) => !terdaftar.has(id));

      const now = DateHelper.now();
      await tx.komposisi_seleksi_pendaftaran.createMany({
         data: baru.map((id_komposisi_seleksi) => ({ ...where, id_komposisi_seleksi, user_modified, create_at: now })),
      });

      return { deleted, created: baru.length };
   });
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteKomposisiSeleksiPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   const { count } = await prisma.komposisi_seleksi_pendaftaran.deleteMany({
      where: { id },
   });

   return count;
};

export type SyaratPendaftaranDataPayload = {
   id_periode_pendaftaran: string;
   id_jenis_syarat_seleksi: string;
   id_syarat_seleksi: string;
   wajib: IyaTidak;
   user_modified?: string | null;
};

export const syaratPendaftaranSelectFields = {
   id: true,
   id_periode_pendaftaran: true,
   id_jenis_syarat_seleksi: true,
   id_syarat_seleksi: true,
   wajib: true,
   jenis_syarat_seleksi: { select: { id: true, kode: true, nama: true } },
   syarat_seleksi: {
      select: {
         id: true,
         kode: true,
         nama: true,
         tipe_syarat: true,
         kelompok_syarat: { select: { id: true, nama: true } },
      },
   },
} as const;

export const getAllSyaratPendaftaranRepository = async (prisma: PrismaClient, filter: { id_periode_pendaftaran: string }) => {
   const where: Prisma.syarat_pendaftaranWhereInput = { id_periode_pendaftaran: filter.id_periode_pendaftaran };

   const queries = {
      data: prisma.syarat_pendaftaran.findMany({
         where,
         select: syaratPendaftaranSelectFields,
         orderBy: [{ jenis_syarat_seleksi: { nama: "asc" } }, { syarat_seleksi: { nama: "asc" } }],
      }),
      total: prisma.syarat_pendaftaran.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailSyaratPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.syarat_pendaftaran.findUnique({
      where: { id },
      select: syaratPendaftaranSelectFields,
   });
};

/** Mengecek kombinasi jenis syarat + syarat seleksi yang sama pada periode (baris `excludeId` diabaikan). */
export const isSyaratPendaftaranExistsRepository = async (
   prisma: PrismaClient,
   payload: Pick<SyaratPendaftaranDataPayload, "id_periode_pendaftaran" | "id_jenis_syarat_seleksi" | "id_syarat_seleksi">,
   excludeId?: string,
) => {
   const total = await prisma.syarat_pendaftaran.count({
      where: {
         id_periode_pendaftaran: payload.id_periode_pendaftaran,
         id_jenis_syarat_seleksi: payload.id_jenis_syarat_seleksi,
         id_syarat_seleksi: payload.id_syarat_seleksi,
         ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
   });

   return total > 0;
};

/** Menyimpan beberapa syarat pendaftaran sekaligus; semua gagal bila salah satu melanggar constraint. */
export const createManySyaratPendaftaranRepository = async (prisma: PrismaClient, payloads: SyaratPendaftaranDataPayload[]) => {
   const now = DateHelper.now();

   return await prisma.$transaction(payloads.map((payload) => prisma.syarat_pendaftaran.create({ data: { ...payload, create_at: now } })));
};

/** Mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
export const updateSyaratPendaftaranRepository = async (prisma: PrismaClient, id: string, payload: SyaratPendaftaranDataPayload) => {
   const { count } = await prisma.syarat_pendaftaran.updateMany({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Jumlah berkas pendaftar yang sudah diunggah untuk satu syarat pendaftaran. */
export const jumlahBerkasSyaratPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.berkas_pendaftar.count({ where: { id_syarat_pendaftaran: id } });
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteSyaratPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   const { count } = await prisma.syarat_pendaftaran.deleteMany({
      where: { id },
   });

   return count;
};

export type KuesionerPendaftaranDataPayload = {
   id_periode_pendaftaran: string;
   id_kuesioner_pmb: string;
   user_modified?: string | null;
};

const kuesionerPendaftaranSelectFields = {
   id: true,
   id_periode_pendaftaran: true,
   id_kuesioner_pmb: true,
   kuesioner_pmb: {
      select: {
         id: true,
         kode: true,
         pertanyaan: true,
         jenis_pertanyaan: true,
         wajib: true,
      },
   },
} as const;

export const getAllKuesionerPendaftaranRepository = async (prisma: PrismaClient, filter: { id_periode_pendaftaran: string }) => {
   const where: Prisma.kuesioner_pendaftaranWhereInput = { id_periode_pendaftaran: filter.id_periode_pendaftaran };

   const queries = {
      data: prisma.kuesioner_pendaftaran.findMany({
         where,
         select: kuesionerPendaftaranSelectFields,
         orderBy: { kuesioner_pmb: { kode: "asc" } },
      }),
      total: prisma.kuesioner_pendaftaran.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailKuesionerPendaftaranRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kuesioner_pendaftaran.findUnique({
      where: { id },
      select: kuesionerPendaftaranSelectFields,
   });
};

/**
 * Mengecek kuesioner yang sama pada periode (baris `excludeId` diabaikan).
 * Tabel tidak punya constraint unique, jadi pengecekan ini satu-satunya penjaga duplikat.
 */
export const isKuesionerPendaftaranExistsRepository = async (
   prisma: PrismaClient,
   payload: Pick<KuesionerPendaftaranDataPayload, "id_periode_pendaftaran" | "id_kuesioner_pmb">,
   excludeId?: string,
) => {
   const total = await prisma.kuesioner_pendaftaran.count({
      where: {
         id_periode_pendaftaran: payload.id_periode_pendaftaran,
         id_kuesioner_pmb: payload.id_kuesioner_pmb,
         ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
   });

   return total > 0;
};

/** Menyimpan beberapa kuesioner sekaligus; semua gagal bila salah satu melanggar constraint. */
export const createManyKuesionerPendaftaranRepository = async (prisma: PrismaClient, payloads: KuesionerPendaftaranDataPayload[]) => {
   const now = DateHelper.now();

   // Nama kolom `creaate_at` mengikuti skema database apa adanya.
   return await prisma.$transaction(
      payloads.map((payload) => prisma.kuesioner_pendaftaran.create({ data: { ...payload, creaate_at: now } })),
   );
};

/** Mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
export const updateKuesionerPendaftaranRepository = async (prisma: PrismaClient | Prisma.TransactionClient, id: string, payload: KuesionerPendaftaranDataPayload) => {
   const { count } = await prisma.kuesioner_pendaftaran.updateMany({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteKuesionerPendaftaranRepository = async (prisma: PrismaClient | Prisma.TransactionClient, id: string) => {
   const { count } = await prisma.kuesioner_pendaftaran.deleteMany({
      where: { id },
   });

   return count;
};

/** Pasangan prefix + jumlah urut NIM yang sudah dipakai baris prodi pendaftaran mana pun (lintas periode); `excludeId` diabaikan. */
export const getPengaturanNimRepository = async (prisma: PrismaClient, excludeId?: string) => {
   const rows = await prisma.program_studi_pendaftaran.findMany({
      where: excludeId ? { id: { not: excludeId } } : {},
      distinct: ["prefix_nim", "jumlah_urut_nim"],
      select: { prefix_nim: true, jumlah_urut_nim: true },
   });
   return rows.map((r) => ({ prefix: Number(r.prefix_nim), jumlah: Number(r.jumlah_urut_nim) }));
};

/** Jenis program periode beserta flag klaim periodenya. */
export const getJenisProgramKlaimRepository = async (prisma: Prisma.TransactionClient | PrismaClient, id: string) => {
   return prisma.jenis_program_periode_pendaftaran.findUnique({
      where: { id },
      select: { id: true, id_periode_pendaftaran: true, kelulusan_ditetapkan_pada: true, periode_pendaftaran: { select: { khusus_klaim: true } } },
   });
};

/** Kode prodi → id program studi untuk prodi yang dibuka pada jenis program periode. */
export const getProdiPerKodeRepository = async (prisma: Prisma.TransactionClient | PrismaClient, id_jpp: string) => {
   const rows = await prisma.program_studi_pendaftaran.findMany({
      where: { id_jenis_program_periode_pendaftaran: id_jpp },
      select: { program_studi: { select: { id: true, kode: true } } },
   });
   return new Map(rows.map((r) => [r.program_studi.kode, r.program_studi.id] as [string, string]));
};

/** Nomor ujian peserta nasional yang sudah ada pada periode (unik per periode). */
export const getNomorUjianNasionalRepository = async (prisma: Prisma.TransactionClient | PrismaClient, id_periode: string) => {
   const rows = await prisma.peserta_lulus_nasional.findMany({ where: { id_periode_pendaftaran: id_periode }, select: { nomor_ujian: true } });
   return new Set(rows.map((r) => r.nomor_ujian));
};
