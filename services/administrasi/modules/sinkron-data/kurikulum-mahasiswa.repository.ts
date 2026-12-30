import type { PrismaClient } from "../../../../generated/prisma/client";
import { kunciKurikulum, type KurikulumTujuan, type PerubahanKurikulum, type RiwayatKurikulum } from "./kurikulum-mahasiswa";

/** Kurikulum tiap prodi menurut tahunnya. */
export const getReferensiKurikulumMahasiswaRepository = async (prisma: PrismaClient): Promise<Map<string, KurikulumTujuan>> => {
   const kurikulum = await prisma.kurikulum_prodi.findMany({
      select: { id: true, id_program_studi: true, id_tahun_kurikulum: true, tahun_kurikulum: { select: { tahun: true } } },
      orderBy: { tahun_kurikulum: { id_periode: "desc" } },
   });

   // Tahun yang punya dua periode memakai periode ganjil: urutannya menurun, jadi yang ganjil menimpa yang genap.
   return new Map(
      kurikulum.map((item) => [
         kunciKurikulum(item.id_program_studi, Number(item.tahun_kurikulum.tahun)),
         { id_kurikulum_prodi: item.id, id_tahun_kurikulum: item.id_tahun_kurikulum },
      ]),
   );
};

export const getRiwayatKurikulumRepository = async (prisma: PrismaClient, nim: string[]): Promise<RiwayatKurikulum[]> => {
   if (nim.length === 0) return [];

   const riwayat = await prisma.riwayat_pendidikan.findMany({
      where: { nim: { in: nim } },
      select: {
         id: true,
         nim: true,
         id_prodi: true,
         id_kurikulum_prodi: true,
         id_tahun_kurikulum: true,
         program_studi: { select: { kode: true } },
      },
   });

   return riwayat.map(({ program_studi, ...item }) => ({ ...item, kode_prodi: program_studi.kode }));
};

/** Memperbarui kurikulum mahasiswa; mengembalikan jumlah mahasiswa yang diperbarui. */
export const simpanKurikulumMahasiswaRepository = async (
   prisma: PrismaClient,
   perubahan: PerubahanKurikulum[],
   username: string | null,
) => {
   if (perubahan.length === 0) return 0;

   const update_at = new Date();
   const hasil = await prisma.$transaction(
      perubahan.map(({ id_riwayat, id_kurikulum_prodi, id_tahun_kurikulum }) =>
         prisma.riwayat_pendidikan.updateMany({
            where: { id: { in: id_riwayat } },
            data: { id_kurikulum_prodi, id_tahun_kurikulum, update_at, user_modified: username ?? undefined },
         }),
      ),
   );

   return hasil.reduce((jumlah, { count }) => jumlah + count, 0);
};
