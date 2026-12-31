import type { PrismaClient } from "../../../../generated/prisma/client";
import type { BarisPembimbing } from "./pembimbing-akademik";

type Jejak = { create_at: Date; user_modified: string | null };

/** ID periode bimbingan menurut NIP. Dosen dan periode bimbingan yang belum ada ditambah; yang sudah ada tidak diubah. */
const siapkanPeriodeBimbingan = async (prisma: PrismaClient, id_periode: number, baris: BarisPembimbing[], jejak: Jejak) => {
   const menurutNip = new Map(baris.map((item) => [item.nip, item]));
   const cariDosen = () =>
      prisma.dosen_pembimbing.findMany({ where: { nip: { in: [...menurutNip.keys()] } }, select: { id: true, nip: true } });

   let dosen = await cariDosen();
   if (dosen.length < menurutNip.size) {
      const ada = new Set(dosen.map((item) => item.nip));
      await prisma.dosen_pembimbing.createMany({
         data: [...menurutNip.values()].filter((item) => !ada.has(item.nip)).map(({ nip, nama }) => ({ nip, nama, ...jejak })),
         skipDuplicates: true,
      });
      dosen = await cariDosen();
   }

   const nipMenurutId = new Map(dosen.map((item) => [item.id, item.nip as string]));
   const cariPeriode = () =>
      prisma.periode_bimbingan.findMany({
         where: { id_periode, id_dosen_pembimbing: { in: [...nipMenurutId.keys()] } },
         select: { id: true, id_dosen_pembimbing: true },
      });

   let periode = await cariPeriode();
   if (periode.length < nipMenurutId.size) {
      const ada = new Set(periode.map((item) => item.id_dosen_pembimbing));
      await prisma.periode_bimbingan.createMany({
         data: [...nipMenurutId]
            .filter(([id]) => !ada.has(id))
            .map(([id_dosen_pembimbing, nip]) => {
               const { nomor_sk = "", tanggal_sk = null } = menurutNip.get(nip) ?? {};
               return { id_dosen_pembimbing, id_periode, nomor_sk, tanggal_sk, ...jejak };
            }),
         skipDuplicates: true,
      });
      periode = await cariPeriode();
   }

   return new Map(periode.map((item) => [nipMenurutId.get(item.id_dosen_pembimbing) as string, item.id]));
};

/**
 * Menambah pembimbing akademik yang belum ada dan mengganti yang dosennya berbeda; mengembalikan jumlah keduanya.
 * Tanpa transaksi: tiap perintah aman diulang, dan kelompok lain bisa menambah dosen yang sama secara bersamaan.
 */
export const simpanPembimbingAkademikRepository = async (
   prisma: PrismaClient,
   id_periode: number,
   baris: BarisPembimbing[],
   username: string | null,
) => {
   if (baris.length === 0) return 0;

   const tersimpan = await prisma.pembimbing_akademik.findMany({
      where: { id_riwayat_pendidikan: { in: baris.map((item) => item.id_riwayat_pendidikan) }, periode_bimbingan: { id_periode } },
      select: { id: true, id_riwayat_pendidikan: true, periode_bimbingan: { select: { dosen_pembimbing: { select: { nip: true } } } } },
   });
   const lama = new Map<string, { id: string; nip: string | null }[]>();
   for (const { id, id_riwayat_pendidikan, periode_bimbingan } of tersimpan) {
      const item = { id, nip: periode_bimbingan.dosen_pembimbing.nip };
      lama.set(id_riwayat_pendidikan, [...(lama.get(id_riwayat_pendidikan) ?? []), item]);
   }

   // Seorang mahasiswa bisa punya lebih dari satu pembimbing di SIAKAD; cukup salah satunya sama dengan Sevima.
   const berbeda = baris.filter((item) => !lama.get(item.id_riwayat_pendidikan)?.some(({ nip }) => nip === item.nip));
   if (berbeda.length === 0) return 0;

   const waktu = new Date();
   const jejak = { create_at: waktu, user_modified: username };
   const periodeMenurutNip = await siapkanPeriodeBimbingan(prisma, id_periode, berbeda, jejak);

   const baru: { id_riwayat_pendidikan: string; id_periode_bimbingan: string }[] = [];
   const diganti = new Map<string, string[]>();
   for (const { id_riwayat_pendidikan, nip } of berbeda) {
      const id_periode_bimbingan = periodeMenurutNip.get(nip);
      if (!id_periode_bimbingan) continue;

      const ada = lama.get(id_riwayat_pendidikan)?.[0];
      if (ada) diganti.set(id_periode_bimbingan, [...(diganti.get(id_periode_bimbingan) ?? []), ada.id]);
      else baru.push({ id_riwayat_pendidikan, id_periode_bimbingan });
   }

   let jumlah = 0;
   if (baru.length > 0) {
      const { count } = await prisma.pembimbing_akademik.createMany({
         data: baru.map((item) => ({ ...item, ...jejak })),
         skipDuplicates: true,
      });
      jumlah += count;
   }
   for (const [id_periode_bimbingan, id] of diganti) {
      const { count } = await prisma.pembimbing_akademik.updateMany({
         where: { id: { in: id } },
         data: { id_periode_bimbingan, update_at: waktu, user_modified: username },
      });
      jumlah += count;
   }

   return jumlah;
};
