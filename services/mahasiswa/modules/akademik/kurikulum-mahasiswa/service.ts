import { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { getCacheVersion, remember } from "../../../helpers/redis/cache";
import { buildCacheKey, krsCacheScope } from "../../../helpers/redis/cache-key";
import { getKurikulumMahasiswaRepository, getRiwayatPendidikanRepository } from "./repository";

interface KurikulumMahasiswaRow {
   kode_mk_tempuh: string | null;
   nama_mk_tempuh: string | null;
   sks_mk_tempuh: Prisma.Decimal | null;
   sem_mk_tempuh: Prisma.Decimal | null;
   grade_mk_tempuh: string | null;
   is_lulus: string | null;
   keterangan: string | null;
   kode_mk_kurikulum: string;
   nama_mk_kurikulum: string;
   sks_mk_kurikulum: Prisma.Decimal | "";
   status_mk_kurikulum: string;
   semester: Prisma.Decimal;
}

type MatakuliahKurikulum = Awaited<ReturnType<typeof getKurikulumMahasiswaRepository>>[number];

type MatakuliahTempuh = Pick<
   KurikulumMahasiswaRow,
   "kode_mk_tempuh" | "nama_mk_tempuh" | "sks_mk_tempuh" | "sem_mk_tempuh" | "grade_mk_tempuh" | "is_lulus" | "keterangan"
>;

/**
 * Satu mata kuliah kurikulum bisa ditempuh lebih dari sekali (mengulang)
 * atau diakui lewat konversi, sehingga bisa menghasilkan beberapa baris.
 * Info mata kuliah kurikulum hanya ditampilkan pada baris pertama.
 */
const mapToRows = (item: MatakuliahKurikulum): KurikulumMahasiswaRow[] => {
   const tempuh: MatakuliahTempuh[] = [
      ...item.kelas_kuliah.flatMap((kelas) =>
         kelas.krs_detail.map((krsDetail) => ({
            kode_mk_tempuh: kelas.matakuliah.kode,
            nama_mk_tempuh: kelas.matakuliah.nama,
            sks_mk_tempuh: kelas.matakuliah.sks,
            sem_mk_tempuh: krsDetail.krs.status_semester.semester,
            grade_mk_tempuh: krsDetail.nilai_huruf,
            is_lulus: krsDetail.is_lulus,
            keterangan: "KRS",
         })),
      ),
      ...item.matakuliah_konversi.map((konversi) => ({
         kode_mk_tempuh: konversi.matakuliah_kurikulum.matakuliah.kode,
         nama_mk_tempuh: konversi.matakuliah_kurikulum.matakuliah.nama,
         sks_mk_tempuh: konversi.matakuliah_kurikulum.matakuliah.sks,
         sem_mk_tempuh: konversi.matakuliah_kurikulum.semester,
         grade_mk_tempuh: konversi.nilai_huruf,
         is_lulus: "LULUS",
         keterangan: "Pindahan",
      })),
   ];

   const belumDitempuh: MatakuliahTempuh = {
      kode_mk_tempuh: null,
      nama_mk_tempuh: null,
      sks_mk_tempuh: null,
      sem_mk_tempuh: null,
      grade_mk_tempuh: null,
      is_lulus: null,
      keterangan: null,
   };

   return (tempuh.length > 0 ? tempuh : [belumDitempuh]).map((row, index) => ({
      ...row,
      kode_mk_kurikulum: index === 0 ? item.matakuliah.kode : "",
      nama_mk_kurikulum: index === 0 ? item.matakuliah.nama : "",
      sks_mk_kurikulum: index === 0 ? item.matakuliah.sks : "",
      status_mk_kurikulum: index === 0 ? item.status : "",
      semester: item.semester,
   }));
};

export const getKurikulumMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return reply.status(401).send({
         success: false,
         message: "Sesi login tidak valid",
      });
   }

   const data = await remember({
      // Data bersifat per mahasiswa, NIM wajib masuk ke cache key.
      key: `${buildCacheKey(request)}:${nim}:v${await getCacheVersion(krsCacheScope(nim))}`,
      callback: async () => {
         const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

         if (!riwayatPendidikan) {
            return null;
         }

         if (!riwayatPendidikan.id_tahun_kurikulum) {
            return [];
         }

         const results = await getKurikulumMahasiswaRepository(prisma, {
            id_program_studi: riwayatPendidikan.id_prodi,
            id_tahun_kurikulum: riwayatPendidikan.id_tahun_kurikulum,
            id_riwayat_pendidikan: riwayatPendidikan.id,
         });

         return results.flatMap(mapToRows).sort((a, b) => Number(a.semester) - Number(b.semester));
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
