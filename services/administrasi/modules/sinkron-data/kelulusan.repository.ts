import type { PrismaClient } from "../../../../generated/prisma/client";
import { kunciNama, type Lulusan, type RentangYudisium } from "./kelulusan";

const ID_JENIS_KELUAR_LULUS = "1";

export type MahasiswaLulus = Awaited<ReturnType<typeof getMahasiswaLulusRepository>>[number];

export type BarisLulusan = Lulusan & { mahasiswa: MahasiswaLulus };

export const getDaftarPeriodeRepository = async (prisma: PrismaClient) => {
   const periode = await prisma.periode.findMany({ select: { id_periode: true }, orderBy: { id_periode: "desc" } });

   return periode.map((item) => Number(item.id_periode));
};

export const getMahasiswaLulusRepository = async (prisma: PrismaClient, daftarNim: string[]) =>
   await prisma.riwayat_pendidikan.findMany({
      where: { nim: { in: daftarNim } },
      select: {
         id: true,
         nim: true,
         id_prodi: true,
         id_kurikulum_prodi: true,
         lulus_do: { select: { id: true } },
         peserta_yudisium: { select: { id: true } },
         peserta_wisuda: { select: { id: true }, take: 1 },
      },
   });

/** ID predikat menurut kurikulum prodi dan namanya. */
export const getPredikatRepository = async (prisma: PrismaClient) => {
   const predikat = await prisma.predikat_kelulusan.findMany({ select: { id: true, id_kurikulum_prodi: true, nama_id: true } });

   return new Map(predikat.map((item) => [`${item.id_kurikulum_prodi} ${kunciNama(item.nama_id)}`, item.id]));
};

/** Mengembalikan ID periode yudisium menurut nama. Periode baru dibuat beserta prodi pesertanya. */
export const siapkanPeriodeYudisiumRepository = async (
   prisma: PrismaClient,
   id_periode: number,
   daftar: (RentangYudisium & { id_prodi: string[] })[],
   username: string | null,
) => {
   const tersimpan = await prisma.periode_yudisium.findMany({ where: { id_periode }, select: { id: true, nama: true } });
   const idPerNama = new Map(tersimpan.map((item) => [kunciNama(item.nama), item.id]));

   for (const { nama, awal, akhir, id_prodi } of daftar) {
      if (idPerNama.has(kunciNama(nama))) continue;

      const jejak = { create_at: new Date(), user_modified: username };
      const { id } = await prisma.periode_yudisium.create({
         data: {
            id_periode,
            nama,
            tanggal_awal_pendaftaran: awal,
            tanggal_akhir_pendaftaran: akhir,
            ...jejak,
            program_studi_yudisium: { createMany: { data: id_prodi.map((id_program_studi) => ({ id_program_studi, ...jejak })) } },
         },
         select: { id: true },
      });
      idPerNama.set(kunciNama(nama), id);
   }

   return idPerNama;
};

type Wisuda = NonNullable<Lulusan["wisuda"]>;

const kunciWisuda = (nama: string | null, id_periode: unknown) => `${id_periode ? Number(id_periode) : "-"} ${kunciNama(nama)}`;

/** Mengembalikan fungsi pencari ID periode wisuda; periode yang belum ada dibuat. */
export const siapkanPeriodeWisudaRepository = async (
   prisma: PrismaClient,
   lulusan: Lulusan[],
   periodeDikenal: Set<number>,
   username: string | null,
) => {
   const tersimpan = await prisma.periode_wisuda.findMany({ select: { id: true, nama: true, id_periode: true } });
   const idPerKunci = new Map(tersimpan.map((item) => [kunciWisuda(item.nama, item.id_periode), item.id]));
   const periodeSah = ({ id_periode }: Wisuda) => (id_periode && periodeDikenal.has(id_periode) ? id_periode : null);
   const kunci = (wisuda: Wisuda) => kunciWisuda(wisuda.nama, periodeSah(wisuda));

   for (const { wisuda } of lulusan) {
      if (!wisuda || idPerKunci.has(kunci(wisuda))) continue;

      const { id } = await prisma.periode_wisuda.create({
         data: {
            nama: wisuda.nama,
            id_periode: periodeSah(wisuda),
            create_at: new Date(),
            user_modified: username,
         },
         select: { id: true },
      });
      idPerKunci.set(kunci(wisuda), id);
   }

   return (wisuda: Wisuda) => idPerKunci.get(kunci(wisuda)) as string;
};

type Referensi = {
   id_periode: number;
   yudisium: Map<string, string>;
   wisuda: (wisuda: Wisuda) => string;
   predikat: Map<string, string>;
};

const pilihan = (nilai: boolean) => (nilai ? ("IYA" as const) : ("TIDAK" as const));

/**
 * Menambah peserta yudisium, peserta wisuda, dan catatan lulus yang belum ada; yang sudah ada tidak disentuh.
 * Tanpa transaksi: tiap langkah aman diulang karena hanya mengisi yang belum ada.
 */
export const simpanLulusanRepository = async (
   prisma: PrismaClient,
   baris: BarisLulusan[],
   referensi: Referensi,
   username: string | null,
) => {
   const jejak = { create_at: new Date(), user_modified: username };

   const yudisium = await prisma.peserta_yudisium.createMany({
      data: baris
         .filter(({ mahasiswa }) => !mahasiswa.peserta_yudisium)
         .map((item) => ({
            id_riwayat_pendidikan: item.mahasiswa.id,
            id_periode_yudisium: referensi.yudisium.get(kunciNama(item.yudisium)) as string,
            tanggal_keluar: item.tanggal_keluar,
            tanggal_sk_yudisium: item.tanggal_sk,
            nomor_sk_yudisium: item.nomor_sk,
            tanggal_ijazah: item.tanggal_ijazah,
            nomor_ijazah_pt: item.nomor_ijazah,
            nomor_ijazah_nasional: item.pin,
            tanggal_pengambilan_ijazah: item.tanggal_ambil_ijazah,
            tanggal_transkrip: item.tanggal_transkrip,
            nomor_transkrip: item.nomor_transkrip,
            ipk: item.ipk,
            id_predikat_kelulusan: referensi.predikat.get(`${item.mahasiswa.id_kurikulum_prodi} ${kunciNama(item.predikat)}`) ?? null,
            ...jejak,
         })),
      skipDuplicates: true,
   });

   const calonWisuda = baris.flatMap(({ mahasiswa, wisuda, ipk }) =>
      wisuda && mahasiswa.peserta_wisuda.length === 0 ? [{ id: mahasiswa.id, wisuda, ipk }] : [],
   );
   let jumlahWisuda = 0;
   if (calonWisuda.length > 0) {
      const peserta = await prisma.peserta_yudisium.findMany({
         where: { id_riwayat_pendidikan: { in: calonWisuda.map(({ id }) => id) } },
         select: { id: true, id_riwayat_pendidikan: true },
      });
      const idPeserta = new Map(peserta.map((item) => [item.id_riwayat_pendidikan, item.id]));
      const { count } = await prisma.peserta_wisuda.createMany({
         data: calonWisuda.map(({ id, wisuda, ipk }) => ({
            id_riwayat_pendidikan: id,
            id_periode_wisuda: referensi.wisuda(wisuda),
            id_peserta_yudisium: idPeserta.get(id) ?? null,
            setuju_ikut_wisuda: pilihan(wisuda.setuju),
            validasi_mengikuti_wisuda: pilihan(wisuda.valid),
            hadir_dalam_wisuda: pilihan(wisuda.hadir),
            jumlah_undangan: wisuda.jumlah_undangan,
            ipk,
            ...jejak,
         })),
      });
      jumlahWisuda = count;
   }

   const lulus = await prisma.lulus_do.createMany({
      data: baris.flatMap(({ mahasiswa, tanggal_keluar, tanggal_sk, nomor_sk, nomor_ijazah, ipk }) =>
         mahasiswa.lulus_do || !tanggal_keluar
            ? []
            : [
                 {
                    id_riwayat_pendidikan: mahasiswa.id,
                    id_jenis_keluar: ID_JENIS_KELUAR_LULUS,
                    id_periode_keluar: referensi.id_periode,
                    tanggal_keluar,
                    nomor_sk_yudisium: nomor_sk?.slice(0, 80),
                    tanggal_sk_yudisium: tanggal_sk,
                    nomor_ijazah: nomor_ijazah?.slice(0, 80),
                    ipk,
                    ...jejak,
                 },
              ],
      ),
      skipDuplicates: true,
   });

   return yudisium.count + jumlahWisuda + lulus.count;
};
