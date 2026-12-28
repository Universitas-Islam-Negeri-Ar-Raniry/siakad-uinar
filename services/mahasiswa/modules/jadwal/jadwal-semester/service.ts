import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper, formatJam } from "../../../helpers/date";
import { getCacheVersion, remember } from "../../../helpers/redis/cache";
import { buildCacheKey, krsCacheScope } from "../../../helpers/redis/cache-key";
import { getJadwalSemesterRepository, getOptionsRepository, getPeriodeAktifRepository, getRiwayatPendidikanRepository } from "./repository";

const NAMA_HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;

type KelasKuliah = Awaited<ReturnType<typeof getJadwalSemesterRepository>>[number];
type JadwalKelas = KelasKuliah["kelas_kuliah_jadwal"][number];

interface Pertemuan {
   id: string;
   sesi: number;
   tanggal: string | null;
   hari: number;
   nama_hari: string;
   jam_mulai: string | null;
   jam_selesai: string | null;
   ruang: { kode: string; nama: string | null } | null;
   jenis_pertemuan: string;
   termasuk_ujian: boolean;
   status_jadwal: JadwalKelas["status_jadwal"];
   dosen: JadwalKelas["kelas_kuliah_dosen_pengajar"];
}

interface JadwalRutin {
   hari: number;
   nama_hari: string;
   jam_mulai: string | null;
   jam_selesai: string | null;
   ruang: { kode: string; nama: string | null } | null;
   jumlah_pertemuan: number;
}

/**
 * Kolom tanggal bertipe DATE disimpan sebagai tengah malam UTC, sehingga hari dibaca dengan getUTCDay().
 * Dibungkus new Date() karena extension di prisma/prisma.ts mengubah Date menjadi string ISO saat runtime.
 * Hasil: 1 = Senin ... 7 = Minggu.
 */
const getHari = (tanggal: Date | string): number => ((new Date(tanggal).getUTCDay() + 6) % 7) + 1;

const toPertemuan = (jadwal: JadwalKelas): Pertemuan => {
   const hari = getHari(jadwal.tanggal);

   return {
      id: jadwal.id,
      sesi: Number(jadwal.sesi),
      tanggal: DateHelper.toISODate(jadwal.tanggal),
      hari,
      nama_hari: NAMA_HARI[hari - 1],
      jam_mulai: jadwal.jam_mulai ? formatJam(jadwal.jam_mulai.waktu) : null,
      jam_selesai: jadwal.jam_selesai ? formatJam(jadwal.jam_selesai.waktu) : null,
      ruang: jadwal.ruang_kuliah,
      jenis_pertemuan: jadwal.jenis_pertemuan.nama,
      termasuk_ujian: jadwal.jenis_pertemuan.termasuk_ujian === "IYA",
      status_jadwal: jadwal.status_jadwal,
      dosen: jadwal.kelas_kuliah_dosen_pengajar,
   };
};

/**
 * Kelas kuliah tidak punya kolom hari/jam tetap, jadi jadwal rutin diambil dari
 * kombinasi hari + jam + ruang yang paling sering muncul. Pertemuan ujian diabaikan
 * kecuali semua pertemuan adalah ujian. Jika seri, dipilih yang muncul lebih dulu.
 */
const getJadwalRutin = (pertemuan: Pertemuan[]): JadwalRutin | null => {
   const reguler = pertemuan.filter((item) => !item.termasuk_ujian);
   const sumber = reguler.length > 0 ? reguler : pertemuan;

   const kelompok = new Map<string, JadwalRutin>();

   for (const item of sumber) {
      const key = [item.hari, item.jam_mulai, item.jam_selesai, item.ruang?.kode].join("|");
      const existing = kelompok.get(key);

      if (existing) {
         existing.jumlah_pertemuan += 1;
      } else {
         kelompok.set(key, {
            hari: item.hari,
            nama_hari: item.nama_hari,
            jam_mulai: item.jam_mulai,
            jam_selesai: item.jam_selesai,
            ruang: item.ruang,
            jumlah_pertemuan: 1,
         });
      }
   }

   let terbanyak: JadwalRutin | null = null;

   for (const item of kelompok.values()) {
      if (!terbanyak || item.jumlah_pertemuan > terbanyak.jumlah_pertemuan) {
         terbanyak = item;
      }
   }

   return terbanyak;
};

const toJadwalSemester = ({ kelas_kuliah_jadwal, kelas_kuliah_dosen_pengajar, jumlah_pertemuan, ...kelas }: KelasKuliah) => {
   const pertemuan = kelas_kuliah_jadwal.map(toPertemuan);

   return {
      ...kelas,
      dosen: kelas_kuliah_dosen_pengajar,
      jadwal_rutin: getJadwalRutin(pertemuan),
      progres: {
         selesai: pertemuan.filter((item) => item.status_jadwal === "SELESAI").length,
         total: Number(jumlah_pertemuan) || pertemuan.length,
      },
      pertemuan,
   };
};

type JadwalSemester = ReturnType<typeof toJadwalSemester>;

/** Urut berdasarkan hari lalu jam jadwal rutin; kelas tanpa jadwal di akhir. */
const sortJadwalSemester = (a: JadwalSemester, b: JadwalSemester): number => {
   const hariA = a.jadwal_rutin?.hari ?? 8;
   const hariB = b.jadwal_rutin?.hari ?? 8;

   if (hariA !== hariB) {
      return hariA - hariB;
   }

   const jamCompare = (a.jadwal_rutin?.jam_mulai ?? "99:99").localeCompare(b.jadwal_rutin?.jam_mulai ?? "99:99");

   return jamCompare || a.matakuliah.nama.localeCompare(b.matakuliah.nama);
};

const sendUnauthorized = (reply: FastifyReply) =>
   reply.status(401).send({
      success: false,
      message: "Sesi login tidak valid",
   });

const sendNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data tidak ditemukan",
   });

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return sendUnauthorized(reply);
   }

   const query = request.query as { id_periode?: number };

   const data = await remember({
      // Data bersifat per mahasiswa, NIM wajib masuk ke cache key.
      key: `${buildCacheKey(request)}:${nim}:v${await getCacheVersion(krsCacheScope(nim))}`,
      callback: async () => {
         const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

         if (!riwayatPendidikan) {
            return null;
         }

         const idPeriode = query.id_periode ?? Number((await getPeriodeAktifRepository(prisma))?.id_periode ?? 0);

         if (!idPeriode) {
            return [];
         }

         const results = await getJadwalSemesterRepository(prisma, {
            id_riwayat_pendidikan: riwayatPendidikan.id,
            id_periode: idPeriode,
         });

         return results.map(toJadwalSemester).sort(sortJadwalSemester);
      },
   });

   if (!data) {
      return sendNotFound(reply);
   }

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return sendUnauthorized(reply);
   }

   const data = await remember({
      key: `${buildCacheKey(request)}:${nim}:v${await getCacheVersion(krsCacheScope(nim))}`,
      callback: async () => {
         const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

         if (!riwayatPendidikan) {
            return null;
         }

         const results = await getOptionsRepository(prisma, riwayatPendidikan.id);

         return results.map((item) => ({
            id_periode: item.id_periode,
            nama: item.periode.nama,
            status: item.periode.status,
         }));
      },
   });

   if (!data) {
      return sendNotFound(reply);
   }

   return reply.send({
      success: true,
      data,
   });
};
