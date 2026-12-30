import type { PrismaClient } from "../../../../generated/prisma/client";
import { getReferensiKurikulumMahasiswaRepository } from "./kurikulum-mahasiswa.repository";
import type { MataKuliahKurikulumBaru, ReferensiMataKuliahKurikulum } from "./mata-kuliah-kurikulum";

/** Nilai minimum lulus tidak tersedia di Sevima; bawaannya sama dengan sinkron di layanan akademik. */
const GRADE_NILAI_MIN = "C";

export const getReferensiMataKuliahKurikulumRepository = async (prisma: PrismaClient): Promise<ReferensiMataKuliahKurikulum> => {
   const [prodi, kurikulum, nilaiMin] = await Promise.all([
      prisma.program_studi.findMany({ select: { id: true, kode: true } }),
      getReferensiKurikulumMahasiswaRepository(prisma),
      prisma.skala_nilai.findFirst({ where: { grade: GRADE_NILAI_MIN }, select: { id: true } }),
   ]);

   if (!nilaiMin) throw new Error(`Skala nilai "${GRADE_NILAI_MIN}" belum ada di SIAKAD`);

   return { prodi: new Map(prodi.map((item) => [item.kode, item.id])), kurikulum, id_nilai_min: nilaiMin.id };
};

/** ID mata kuliah SIAKAD menurut kodenya. */
export const getMataKuliahMenurutKodeRepository = async (prisma: PrismaClient, kode: string[]) => {
   const mataKuliah = await prisma.matakuliah.findMany({ where: { kode: { in: kode } }, select: { id: true, kode: true } });

   return new Map(mataKuliah.map((item) => [item.kode, item.id]));
};

/** Hanya menambah pasangan prodi, mata kuliah, dan kurikulum yang belum ada; mengembalikan jumlah yang ditambahkan. */
export const tambahMataKuliahKurikulumRepository = async (
   prisma: PrismaClient,
   daftar: MataKuliahKurikulumBaru[],
   nilai_min: string,
   username: string | null,
) => {
   if (daftar.length === 0) return 0;

   const create_at = new Date();
   const { count } = await prisma.matakuliah_kurikulum.createMany({
      data: daftar.map((item) => ({ ...item, nilai_min, create_at, user_modified: username })),
      skipDuplicates: true,
   });

   return count;
};
