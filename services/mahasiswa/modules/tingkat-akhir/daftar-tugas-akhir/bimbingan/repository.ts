import type { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";

/** Null bila tugas akhir tidak ada atau milik mahasiswa lain. */
export const getBimbinganRepository = async (prisma: PrismaClient, nim: string, id_tugas_akhir: string) => {
   return await prisma.tugas_akhir.findFirst({
      where: { id: id_tugas_akhir, riwayat_pendidikan: { nim } },
      select: {
         status: true,
         dosen_pembimbing_ta: {
            orderBy: { pembimbing_ke: "asc" },
            select: {
               id: true,
               nip: true,
               nama: true,
            },
         },
         konsultasi_bimbingan_ta: {
            orderBy: [{ tanggal_bimbingan: "desc" }, { create_at: "desc" }, { id: "asc" }],
            select: {
               id: true,
               topik: true,
               deskripsi: true,
               link_pendukung: true,
               tanggal_bimbingan: true,
               disetujui: true,
               catatan: true,
               dosen_pembimbing_ta: {
                  select: {
                     id: true,
                     nip: true,
                     nama: true,
                  },
               },
               lampiran_konsultasi_ta: {
                  select: {
                     file_name: true,
                     view_link: true,
                     download_link: true,
                  },
               },
            },
         },
      },
   });
};

export type BimbinganTugasAkhir = NonNullable<Awaited<ReturnType<typeof getBimbinganRepository>>>;

export type IsianBimbingan = {
   tanggal_bimbingan: Date;
   id_dosen_pembimbing_ta: string;
   topik: string;
   deskripsi: string | null;
   link_pendukung: string | null;
};

type Berkas = { file_name: string; view_link: string; download_link: string };
type Kunci = { id: string; id_tugas_akhir: string; nim: string };

/** Hanya catatan milik mahasiswa itu yang belum disetujui, selama tugas akhirnya aktif. */
const bolehDiubah = ({ id, id_tugas_akhir, nim }: Kunci) => ({
   id,
   id_tugas_akhir,
   // `not` saja melewatkan baris yang disetujui-nya kosong.
   OR: [{ disetujui: null }, { disetujui: { not: "IYA" as const } }],
   tugas_akhir: { status: "AKTIF" as const, riwayat_pendidikan: { nim } },
});

const pilihBerkas = { file_name: true, view_link: true, download_link: true } as const;

export const createBimbinganRepository = async (
   prisma: PrismaClient,
   id_tugas_akhir: string,
   nim: string,
   isian: IsianBimbingan,
   berkas?: Berkas,
) => {
   const jejak = { create_at: DateHelper.now(), user_modified: nim };

   return await prisma.konsultasi_bimbingan_ta.create({
      data: {
         ...isian,
         ...jejak,
         id_tugas_akhir,
         disetujui: "TIDAK",
         ...(berkas && { lampiran_konsultasi_ta: { create: { ...berkas, ...jejak } } }),
      },
      select: {
         id: true,
      },
   });
};

/** Mengembalikan lampiran yang digantikan; `tersimpan` false bila catatannya sudah disetujui lebih dulu. */
export const updateBimbinganRepository = async (prisma: PrismaClient, kunci: Kunci, isian: IsianBimbingan, berkas?: Berkas) => {
   const waktu = DateHelper.now();
   const { id, nim } = kunci;

   return await prisma.$transaction(async (tx) => {
      const { count } = await tx.konsultasi_bimbingan_ta.updateMany({
         where: bolehDiubah(kunci),
         data: { ...isian, disetujui: "TIDAK", catatan: null, update_at: waktu, user_modified: nim },
      });

      if (count === 0) return { tersimpan: false, lama: null };
      if (!berkas) return { tersimpan: true, lama: null };

      const lama = await tx.lampiran_konsultasi_ta.findUnique({ where: { id_konsultasi_bimbingan_ta: id }, select: pilihBerkas });

      await tx.lampiran_konsultasi_ta.upsert({
         where: { id_konsultasi_bimbingan_ta: id },
         create: { ...berkas, id_konsultasi_bimbingan_ta: id, create_at: waktu, user_modified: nim },
         update: { ...berkas, update_at: waktu, user_modified: nim },
      });

      return { tersimpan: true, lama };
   });
};

/** Mengembalikan lampiran yang ikut terhapus; `tersimpan` false bila catatannya sudah disetujui lebih dulu. */
export const deleteBimbinganRepository = async (prisma: PrismaClient, kunci: Kunci) => {
   const { id, nim } = kunci;

   return await prisma.$transaction(async (tx) => {
      // Mengunci barisnya agar persetujuan yang masuk bersamaan tidak ikut terhapus.
      const { count } = await tx.konsultasi_bimbingan_ta.updateMany({
         where: bolehDiubah(kunci),
         data: { update_at: DateHelper.now(), user_modified: nim },
      });

      if (count === 0) return { tersimpan: false, lama: null };

      const lama = await tx.lampiran_konsultasi_ta.findUnique({ where: { id_konsultasi_bimbingan_ta: id }, select: pilihBerkas });

      await tx.lampiran_konsultasi_ta.deleteMany({ where: { id_konsultasi_bimbingan_ta: id } });
      await tx.konsultasi_bimbingan_ta.delete({ where: { id } });

      return { tersimpan: true, lama };
   });
};
