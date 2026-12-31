import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { hitungRingkasan, pilihNilaiTerbaik, type MatakuliahTranskrip } from "./aturan";
import { getRiwayatPendidikanRepository, getTranskripRepository } from "./repository";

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
      lulus: item.is_lulus === "LULUS",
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
      lulus: Number(item.nilai_indeks ?? 0) > 0,
      keterangan: "Pindahan" as const,
   })),
];

// Number() dipakai karena extension di prisma/prisma.ts mengubah Decimal menjadi number saat runtime.
const sortMatakuliah = (a: MatakuliahTranskrip, b: MatakuliahTranskrip): number =>
   Number(a.semester) - Number(b.semester) || a.kode.localeCompare(b.kode);

export const susunTranskrip = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   const transkrip = await getTranskripRepository(prisma, id_riwayat_pendidikan);
   const matakuliah = pilihNilaiTerbaik(toMatakuliahTranskrip(transkrip)).sort(sortMatakuliah);

   return { matakuliah, ringkasan: hitungRingkasan(matakuliah) };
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

         return await susunTranskrip(prisma, riwayatPendidikan.id);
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
