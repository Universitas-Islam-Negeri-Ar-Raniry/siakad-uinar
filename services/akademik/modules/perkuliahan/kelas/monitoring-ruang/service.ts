import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import {
   getJadwalPeriodeRepository,
   getPeriodeAktifRepository,
   getPeriodeSebelumnyaRepository,
   getSemuaRuangRepository,
   getSlotOperasionalRepository,
} from "./repository";
import { remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";

dayjs.extend(utc);

type RowJadwal = {
   id_ruang_kuliah: string | null;
   tanggal: Date | string | null;
   jam_mulai: { waktu: Date | string } | null;
   jam_selesai: { waktu: Date | string } | null;
};

const DAFTAR_HARI: { isodow: number; label: string }[] = [
   { isodow: 1, label: "Senin" },
   { isodow: 2, label: "Selasa" },
   { isodow: 3, label: "Rabu" },
   { isodow: 4, label: "Kamis" },
   { isodow: 5, label: "Jumat" },
   { isodow: 6, label: "Sabtu" },
];

const tanggalKeUtc = (tanggal: Date | string) => {
   if (typeof tanggal === "string") {
      return new Date(`${tanggal.slice(0, 10)}T00:00:00.000Z`);
   }
   return new Date(Date.UTC(tanggal.getUTCFullYear(), tanggal.getUTCMonth(), tanggal.getUTCDate()));
};

const jamKeMenit = (waktu: Date | string) => {
   const date = typeof waktu === "string" ? new Date(waktu) : waktu;

   if (!isNaN(date.getTime())) {
      return date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
   }

   const [jam = "0", menit = "0", detik = "0"] = (waktu as string).split(":");
   return Number(jam) * 60 + Number(menit) + Number(detik) / 60;
};

const selisihJam = (mulai: Date | string, selesai: Date | string) => (jamKeMenit(selesai) - jamKeMenit(mulai)) / 60;

const isodow = (tanggal: Date) => (tanggal.getUTCDay() === 0 ? 7 : tanggal.getUTCDay());

const hitungUtil = (jam: number, tersedia: number) => (tersedia > 0 ? (jam / tersedia) * 100 : 0);

const round1 = (value: number) => Math.round(value * 10) / 10;

const hitungHariOperasional = (tanggalMulai: Date, tanggalSelesai: Date) => {
   const mulai = dayjs.utc(tanggalMulai).startOf("day");
   const selesai = dayjs.utc(tanggalSelesai).startOf("day");

   let total = 0;
   let cursor = mulai;

   while (cursor.isBefore(selesai) || cursor.isSame(selesai)) {
      const hari = cursor.day() === 0 ? 7 : cursor.day();
      if (hari >= 1 && hari <= 6) {
         total += 1;
      }
      cursor = cursor.add(1, "day");
   }

   return total;
};

const agregasiPeriode = (rows: RowJadwal[]) => {
   const perRuang = new Map<string, { jadwal: number; jam: number }>();
   const perHari = new Map<number, { jam: number }>();
   const tanggalPerHari = new Map<number, Set<number>>();
   const tanggalSet = new Set<number>();

   let totalJadwal = 0;
   let totalJam = 0;

   for (const row of rows) {
      if (row.id_ruang_kuliah === null || !row.tanggal || !row.jam_mulai || !row.jam_selesai) {
         continue;
      }

      const tanggal = tanggalKeUtc(row.tanggal);
      const jam = selisihJam(row.jam_mulai.waktu, row.jam_selesai.waktu);
      if (jam <= 0) {
         continue;
      }

      totalJadwal += 1;
      totalJam += jam;

      const catatanRuang = perRuang.get(row.id_ruang_kuliah) ?? { jadwal: 0, jam: 0 };
      catatanRuang.jadwal += 1;
      catatanRuang.jam += jam;
      perRuang.set(row.id_ruang_kuliah, catatanRuang);

      tanggalSet.add(tanggal.getTime());

      const hari = isodow(tanggal);
      const catatanHari = perHari.get(hari) ?? { jam: 0 };
      catatanHari.jam += jam;
      perHari.set(hari, catatanHari);

      const setTanggal = tanggalPerHari.get(hari) ?? new Set<number>();
      setTanggal.add(tanggal.getTime());
      tanggalPerHari.set(hari, setTanggal);
   }

   const tanggalArr = [...tanggalSet].sort((a, b) => a - b);

   return {
      perRuang,
      perHari,
      tanggalPerHari,
      totalJadwal,
      totalJam,
      tanggalMulai: tanggalArr.length ? new Date(tanggalArr[0]) : null,
      tanggalSelesai: tanggalArr.length ? new Date(tanggalArr[tanggalArr.length - 1]) : null,
   };
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const periode = await getPeriodeAktifRepository(prisma);
   const idPeriode = periode ? Number(periode.id_periode) : null;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const periodeSebelumnya = idPeriode ? await getPeriodeSebelumnyaRepository(prisma, idPeriode) : null;

         const [rowsAktif, rowsSebelumnya, semuaRuang, slot] = await Promise.all([
            idPeriode ? getJadwalPeriodeRepository(prisma, idPeriode) : Promise.resolve([]),
            periodeSebelumnya ? getJadwalPeriodeRepository(prisma, Number(periodeSebelumnya.id_periode)) : Promise.resolve([]),
            getSemuaRuangRepository(prisma),
            getSlotOperasionalRepository(prisma),
         ]);

         const jamOperasionalPerHari = slot._min?.waktu && slot._max?.waktu ? selisihJam(slot._min.waktu, slot._max.waktu) : 0;

         const { perRuang, perHari, tanggalPerHari, totalJadwal, totalJam, tanggalMulai, tanggalSelesai } = agregasiPeriode(rowsAktif);

         const jumlahRuangAktif = perRuang.size;
         const jumlahHariOperasional = tanggalMulai && tanggalSelesai ? hitungHariOperasional(tanggalMulai, tanggalSelesai) : 0;
         const totalJamTersedia = jumlahRuangAktif * jumlahHariOperasional * jamOperasionalPerHari;

         const utilisasi = hitungUtil(totalJam, totalJamTersedia);

         let utilisasiSebelumnya = 0;
         if (periodeSebelumnya) {
            const sebelumnya = agregasiPeriode(rowsSebelumnya);
            const hariOperasionalSebelumnya =
               sebelumnya.tanggalMulai && sebelumnya.tanggalSelesai
                  ? hitungHariOperasional(sebelumnya.tanggalMulai, sebelumnya.tanggalSelesai)
                  : 0;
            const tersedia = sebelumnya.perRuang.size * hariOperasionalSebelumnya * jamOperasionalPerHari;
            utilisasiSebelumnya = hitungUtil(sebelumnya.totalJam, tersedia);
         }

         const utilisasiDelta = periodeSebelumnya ? round1(utilisasi - utilisasiSebelumnya) : null;

         const mapRuang = new Map(semuaRuang.map((ruang) => [ruang.id, ruang]));

         const detail = [...perRuang.entries()]
            .map(([idRuang, item]) => {
               const ruang = mapRuang.get(idRuang);
               const jamTersediaRuang = jumlahHariOperasional * jamOperasionalPerHari;

               return {
                  id: idRuang,
                  ruang: ruang?.nama ?? ruang?.kode ?? "-",
                  gedung: ruang?.fakultas?.nama ?? ruang?.program_studi?.nama ?? "-",
                  kapasitas: Number(ruang?.kapasitas ?? 0),
                  jadwal: item.jadwal,
                  jam: Math.round(item.jam),
                  utilisasi: round1(hitungUtil(item.jam, jamTersediaRuang)),
               };
            })
            .sort((a, b) => b.utilisasi - a.utilisasi);

         const utilisasiPerHari = DAFTAR_HARI.map(({ isodow: nomorHari, label }) => {
            const catatanHari = perHari.get(nomorHari);
            const jumlahTanggal = tanggalPerHari.get(nomorHari)?.size ?? 0;

            return {
               label,
               value: catatanHari ? round1(hitungUtil(catatanHari.jam, jumlahRuangAktif * jumlahTanggal * jamOperasionalPerHari)) : 0,
            };
         });

         const hariIni = dayjs.utc().startOf("day").toDate().getTime();
         const ruangDigunakanHariIni = new Set<string>();

         for (const row of rowsAktif) {
            if (row.id_ruang_kuliah !== null && row.tanggal && tanggalKeUtc(row.tanggal).getTime() === hariIni) {
               ruangDigunakanHariIni.add(row.id_ruang_kuliah);
            }
         }

         const digunakan = ruangDigunakanHariIni.size;
         const kosong = Math.max(jumlahRuangAktif - digunakan, 0);
         const tidakAktif = Math.max(semuaRuang.length - jumlahRuangAktif, 0);
         const totalKapasitas = semuaRuang.reduce((total, ruang) => total + Number(ruang.kapasitas ?? 0), 0);
         const persen = (jumlah: number) => round1(hitungUtil(jumlah, semuaRuang.length));

         return {
            periode: periode ? { id_periode: idPeriode, nama: periode.nama } : null,
            summary: {
               totalRuang: semuaRuang.length,
               totalRuangAktif: jumlahRuangAktif,
               utilisasi: round1(utilisasi),
               utilisasiDelta,
               totalJadwal,
               totalJam: Math.round(totalJam),
               rataRataJam: round1(jumlahRuangAktif > 0 ? totalJam / jumlahRuangAktif : 0),
            },
            utilisasiPerHari,
            statusRuang: {
               digunakan,
               kosong,
               tidakAktif,
               kapasitas: totalKapasitas,
               persentaseDigunakan: persen(digunakan),
               persentaseKosong: persen(kosong),
               persentaseTidakAktif: persen(tidakAktif),
            },
            ruangTertinggi: detail.slice(0, 4),
            detail,
         };
      },
   });

   return reply.send({
      success: true,
      data,
   });
};
