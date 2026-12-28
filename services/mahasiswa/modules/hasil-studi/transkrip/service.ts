import { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { getRiwayatPendidikanRepository, getTranskripRepository } from "./repository";

interface MatakuliahTranskrip {
   kode: string;
   nama: string;
   semester: Prisma.Decimal;
   sks: Prisma.Decimal;
   nilai_huruf: string | null;
   nilai_indeks: Prisma.Decimal | null;
   nilai_bobot: Prisma.Decimal | null;
   keterangan: "KRS" | "Pindahan";
}

type Transkrip = Awaited<ReturnType<typeof getTranskripRepository>>;

const toMatakuliahTranskrip = ({ krsDetail, matakuliahKonversi }: Transkrip): MatakuliahTranskrip[] => [
   ...krsDetail.map((item) => ({
      kode: item.kelas_kuliah.matakuliah.kode,
      nama: item.kelas_kuliah.matakuliah.nama,
      semester: item.kelas_kuliah.matakuliah_kurikulum.semester,
      sks: item.kelas_kuliah.matakuliah.sks,
      nilai_huruf: item.nilai_huruf,
      nilai_indeks: item.nilai_indeks,
      nilai_bobot: item.nilai_bobot,
      keterangan: "KRS" as const,
   })),
   ...matakuliahKonversi.map((item) => ({
      kode: item.matakuliah_kurikulum.matakuliah.kode,
      nama: item.matakuliah_kurikulum.matakuliah.nama,
      semester: item.matakuliah_kurikulum.semester,
      sks: item.matakuliah_kurikulum.matakuliah.sks,
      nilai_huruf: item.nilai_huruf,
      nilai_indeks: item.nilai_indeks,
      nilai_bobot: item.nilai_bobot,
      keterangan: "Pindahan" as const,
   })),
];

// Number() dipakai karena extension di prisma/prisma.ts mengubah Decimal menjadi number saat runtime.
const sortMatakuliah = (a: MatakuliahTranskrip, b: MatakuliahTranskrip): number =>
   Number(a.semester) - Number(b.semester) || a.kode.localeCompare(b.kode);

/**
 * Dijumlahkan dengan Prisma.Decimal agar tidak ada galat pembulatan float.
 * Decimal.plus() menerima number maupun Decimal, jadi aman untuk nilai hasil extension.
 */
const hitungRingkasan = (matakuliah: MatakuliahTranskrip[]) => {
   const totalSks = matakuliah.reduce((total, item) => total.plus(item.sks), new Prisma.Decimal(0));
   const totalBobot = matakuliah.reduce((total, item) => total.plus(item.nilai_bobot ?? 0), new Prisma.Decimal(0));
   const ipk = totalSks.isZero() ? new Prisma.Decimal(0) : totalBobot.dividedBy(totalSks);

   return {
      total_sks: totalSks.toNumber(),
      total_bobot: totalBobot.toDecimalPlaces(2).toNumber(),
      ipk: ipk.toDecimalPlaces(2).toNumber(),
   };
};

export const getTranskripService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return reply.status(401).send({
         success: false,
         message: "Sesi login tidak valid",
      });
   }

   const data = await remember({
      // Data bersifat per mahasiswa, NIM wajib masuk ke cache key.
      key: `${buildCacheKey(request)}:${nim}`,
      callback: async () => {
         const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

         if (!riwayatPendidikan) {
            return null;
         }

         const matakuliah = toMatakuliahTranskrip(await getTranskripRepository(prisma, riwayatPendidikan.id)).sort(sortMatakuliah);

         return {
            matakuliah,
            ringkasan: hitungRingkasan(matakuliah),
         };
      },
   });

   if (!data) {
      return reply.status(404).send({
         success: false,
         message: "Data tidak ditemukan",
      });
   }

   return reply.send({
      success: true,
      data,
   });
};
