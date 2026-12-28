import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper, formatJam } from "../../../helpers/date";
import { getCacheVersion, remember } from "../../../helpers/redis/cache";
import { krsCacheScope } from "../../../helpers/redis/cache-key";
import { getJadwalMingguIniRepository, getRiwayatPendidikanRepository } from "./repository";

dayjs.extend(utc);
dayjs.extend(timezone);

const TIMEZONE = "Asia/Jakarta";

/**
 * Rentang Senin–Minggu (WIB) dari minggu yang memuat `tanggal`.
 * Tanpa `tanggal`, dipakai hari ini.
 */
const getRentangMinggu = (tanggal?: string) => {
   const acuan = tanggal ? dayjs.tz(tanggal, TIMEZONE) : dayjs().tz(TIMEZONE);

   // dayjs menggeser tanggal yang tidak ada (mis. 2026-02-30 menjadi 2026-03-02), jadi dicek ulang.
   if (!acuan.isValid() || (tanggal && acuan.format("YYYY-MM-DD") !== tanggal)) {
      return null;
   }

   // dayjs: 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
   const senin = acuan.subtract((acuan.day() + 6) % 7, "day");

   return {
      mulai: senin.format("YYYY-MM-DD"),
      selesai: senin.add(6, "day").format("YYYY-MM-DD"),
   };
};

type JadwalMingguIni = Awaited<ReturnType<typeof getJadwalMingguIniRepository>>[number];

const mapJadwal = ({
   jam_mulai,
   jam_selesai,
   ruang_kuliah,
   kelas_kuliah,
   kelas_kuliah_dosen_pengajar,
   jenis_pertemuan,
   ...item
}: JadwalMingguIni) => ({
   ...item,
   tanggal: DateHelper.toISODate(item.tanggal),
   jenis_pertemuan: jenis_pertemuan.nama,
   jam_mulai: jam_mulai ? formatJam(jam_mulai.waktu) : null,
   jam_selesai: jam_selesai ? formatJam(jam_selesai.waktu) : null,
   ruang: ruang_kuliah,
   matakuliah: kelas_kuliah.matakuliah,
   kelas: kelas_kuliah.nama,
   dosen: kelas_kuliah_dosen_pengajar,
});

export const getJadwalMingguIniService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return reply.status(401).send({
         success: false,
         message: "Sesi login tidak valid",
      });
   }

   const query = request.query as { tanggal?: string };
   const minggu = getRentangMinggu(query.tanggal);

   if (!minggu) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: {
            tanggal: "Tanggal tidak valid",
         },
      });
   }

   const data = await remember({
      // Per mahasiswa dan per minggu. Sengaja tidak memakai URL mentah agar request
      // tanpa `tanggal` tidak menyajikan jadwal minggu lalu setelah pergantian minggu.
      key: `GET:/jadwal/jadwal-minggu-ini:${nim}:${minggu.mulai}:v${await getCacheVersion(krsCacheScope(nim))}`,
      callback: async () => {
         const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

         if (!riwayatPendidikan) {
            return null;
         }

         const jadwal = await getJadwalMingguIniRepository(prisma, {
            id_riwayat_pendidikan: riwayatPendidikan.id,
            tanggal_mulai: new Date(minggu.mulai),
            tanggal_selesai: new Date(minggu.selesai),
         });

         return {
            minggu,
            jadwal: jadwal.map(mapJadwal),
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
