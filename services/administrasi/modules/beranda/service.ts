import type { FastifyReply } from "fastify";
import type { PrismaClient } from "../../../../generated/prisma/client";
import { awalTujuhHari, isiHariKosong, susunPeringatan } from "./aturan";
import {
   getAplikasiTeratasRepository,
   getJumlahPermintaanRepository,
   getKlienRepository,
   getPenggunaPerPeranRepository,
   getPermintaanHarianRepository,
} from "./repository";

const SATU_HARI_MS = 86_400_000;

export const getRingkasanService = async (prisma: PrismaClient, reply: FastifyReply) => {
   const sekarang = new Date();
   const awalMinggu = awalTujuhHari(sekarang);

   const [peran, klien, permintaan, harian, teratas] = await Promise.all([
      getPenggunaPerPeranRepository(prisma),
      getKlienRepository(prisma),
      getJumlahPermintaanRepository(prisma, new Date(sekarang.getTime() - SATU_HARI_MS)),
      getPermintaanHarianRepository(prisma, awalMinggu),
      getAplikasiTeratasRepository(prisma, awalMinggu),
   ]);

   const per_peran = peran.map((item) => ({ peran: item.role_akses, jumlah: item._count._all })).sort((a, b) => b.jumlah - a.jumlah);
   const namaKlien = new Map(klien.map((item) => [item.id, item.nama]));

   return reply.send({
      success: true,
      data: {
         peringatan: susunPeringatan(klien, sekarang),
         pengguna: { total: per_peran.reduce((jumlah, item) => jumlah + item.jumlah, 0), per_peran },
         aplikasi: { total: klien.length, aktif: klien.filter((item) => item.aktif === "IYA").length },
         permintaan_24_jam: permintaan,
         permintaan_harian: isiHariKosong(harian, sekarang),
         aplikasi_teratas: teratas.map((item) => ({
            id: item.id_klien,
            nama: namaKlien.get(item.id_klien ?? "") ?? "-",
            jumlah: item._count._all,
         })),
      },
   });
};
