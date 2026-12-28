import type { PrismaClient } from "../../../../generated/prisma/client";
import type { PermintaanHarian } from "./aturan";

export type JumlahPermintaan = { total: number; ditolak: number; galat: number };

const MAKS_APLIKASI_TERATAS = 5;

export const getPenggunaPerPeranRepository = (prisma: PrismaClient) =>
   prisma.pengguna.groupBy({ by: ["role_akses"], _count: { _all: true } });

export const getKlienRepository = (prisma: PrismaClient) =>
   prisma.api_klien.findMany({
      select: {
         id: true,
         nama: true,
         aktif: true,
         api_kunci: { where: { dicabut_pada: null }, select: { awalan: true, dicabut_pada: true, kedaluwarsa_pada: true } },
      },
   });

export const getJumlahPermintaanRepository = async (prisma: PrismaClient, sejak: Date): Promise<JumlahPermintaan> => {
   const perKode = await prisma.api_log_akses.groupBy({
      by: ["kode_respons"],
      where: { waktu: { gte: sejak } },
      _count: { _all: true },
   });
   const jumlah = (cocok: (kode: number) => boolean) =>
      perKode.reduce((total, item) => (cocok(item.kode_respons) ? total + item._count._all : total), 0);

   return {
      total: jumlah(() => true),
      ditolak: jumlah((kode) => kode >= 400 && kode <= 499),
      galat: jumlah((kode) => kode >= 500),
   };
};

/**
 * Raw SQL: groupBy Prisma hanya menerima kolom, bukan ekspresi tanggal WIB dari `waktu`.
 * Alternatifnya satu groupBy per hari (7 query) atau mengambil seluruh log ke memori.
 * `sejak` dikirim sebagai parameter, dan satu perintah membuat hitungan semua hari berasal dari keadaan data yang sama.
 */
export const getPermintaanHarianRepository = (prisma: PrismaClient, sejak: Date) =>
   prisma.$queryRaw<PermintaanHarian[]>`
      SELECT
         to_char(waktu AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') AS tanggal,
         (count(*) FILTER (WHERE kode_respons < 400))::int AS berhasil,
         (count(*) FILTER (WHERE kode_respons BETWEEN 400 AND 499))::int AS ditolak,
         (count(*) FILTER (WHERE kode_respons >= 500))::int AS galat
      FROM api_log_akses
      WHERE waktu >= ${sejak}
      GROUP BY 1`;

export const getAplikasiTeratasRepository = (prisma: PrismaClient, sejak: Date) =>
   prisma.api_log_akses.groupBy({
      by: ["id_klien"],
      where: { waktu: { gte: sejak }, id_klien: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { id: "desc" } },
      take: MAKS_APLIKASI_TERATAS,
   });
