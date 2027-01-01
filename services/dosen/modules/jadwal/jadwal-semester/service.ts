import type { FastifyReply, FastifyRequest } from "fastify";
import type { PrismaClient } from "../../../../../generated/prisma/client";
import { formatJam, formatTanggal, getHari } from "../../../helpers/date";
import { getIdPeriodeAktif } from "../../../helpers/periode";
import { sendUnauthorized } from "../../../helpers/respons";
import { getJadwalSemesterRepository, getOptionsRepository } from "./repository";

type KelasKuliah = Awaited<ReturnType<typeof getJadwalSemesterRepository>>[number];

const toPertemuan = (item: KelasKuliah["kelas_kuliah_jadwal"][number]) => ({
   id: item.id,
   sesi: Number(item.sesi),
   tanggal: formatTanggal(item.tanggal),
   ...getHari(item.tanggal),
   jam_mulai: item.jam_mulai && formatJam(item.jam_mulai.waktu),
   jam_selesai: item.jam_selesai && formatJam(item.jam_selesai.waktu),
   ruang: item.ruang_kuliah,
   jenis_pertemuan: item.jenis_pertemuan.nama,
   termasuk_ujian: item.jenis_pertemuan.termasuk_ujian === "IYA",
   status_jadwal: item.status_jadwal,
   dosen: item.kelas_kuliah_dosen_pengajar.nama_dosen_pengajar,
});

type Pertemuan = ReturnType<typeof toPertemuan>;
type JadwalRutin = Pick<Pertemuan, "hari" | "nama_hari" | "jam_mulai" | "jam_selesai" | "ruang"> & { jumlah_pertemuan: number };

/**
 * Kelas kuliah tidak punya kolom hari dan jam tetap, jadi jadwal rutin diambil dari kombinasi
 * hari, jam, dan ruang yang paling sering muncul. Ujian diabaikan kecuali semua pertemuan adalah ujian.
 * Jika seri, dipilih yang muncul lebih dulu.
 */
const getJadwalRutin = (pertemuan: Pertemuan[]): JadwalRutin | null => {
   const reguler = pertemuan.filter((item) => !item.termasuk_ujian);
   const kelompok = new Map<string, JadwalRutin>();

   for (const { hari, nama_hari, jam_mulai, jam_selesai, ruang } of reguler.length > 0 ? reguler : pertemuan) {
      const key = [hari, jam_mulai, jam_selesai, ruang?.kode].join("|");
      const rutin = kelompok.get(key) ?? { hari, nama_hari, jam_mulai, jam_selesai, ruang, jumlah_pertemuan: 0 };

      rutin.jumlah_pertemuan += 1;
      kelompok.set(key, rutin);
   }

   // sort() stabil, sehingga urutan kemunculan tetap berlaku saat jumlahnya sama.
   return [...kelompok.values()].sort((a, b) => b.jumlah_pertemuan - a.jumlah_pertemuan)[0] ?? null;
};

const toJadwalSemester = (kelas: KelasKuliah) => {
   const pertemuan = kelas.kelas_kuliah_jadwal.map(toPertemuan);

   return {
      id: kelas.id,
      nama: kelas.nama,
      matakuliah: kelas.matakuliah,
      dosen: kelas.kelas_kuliah_dosen_pengajar,
      jadwal_rutin: getJadwalRutin(pertemuan),
      progres: {
         selesai: pertemuan.filter((item) => item.status_jadwal === "SELESAI").length,
         total: Number(kelas.jumlah_pertemuan) || pertemuan.length,
      },
      pertemuan,
   };
};

type JadwalSemester = ReturnType<typeof toJadwalSemester>;

/** Urut berdasarkan hari lalu jam jadwal rutin; kelas tanpa jadwal di akhir. */
const urutkanJadwal = (a: JadwalSemester, b: JadwalSemester): number =>
   (a.jadwal_rutin?.hari ?? 8) - (b.jadwal_rutin?.hari ?? 8) ||
   (a.jadwal_rutin?.jam_mulai ?? "99:99").localeCompare(b.jadwal_rutin?.jam_mulai ?? "99:99") ||
   a.matakuliah.nama.localeCompare(b.matakuliah.nama);

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nip = request.user?.preferred_username;

   if (!nip) {
      return sendUnauthorized(reply);
   }

   const query = request.query as { id_periode?: number };
   const idPeriode = query.id_periode ?? (await getIdPeriodeAktif(prisma));
   const results = idPeriode ? await getJadwalSemesterRepository(prisma, { nip, id_periode: idPeriode }) : [];

   return reply.send({
      success: true,
      data: results.map(toJadwalSemester).sort(urutkanJadwal),
   });
};

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nip = request.user?.preferred_username;

   if (!nip) {
      return sendUnauthorized(reply);
   }

   return reply.send({
      success: true,
      data: await getOptionsRepository(prisma, nip),
   });
};
