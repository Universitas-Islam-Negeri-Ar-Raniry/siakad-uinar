import type { Prisma } from "../../../generated/prisma/client";
import { formatJam, formatTanggal, getHari } from "./date";

export const selectPertemuan = {
   id: true,
   sesi: true,
   tanggal: true,
   status_jadwal: true,
   jenis_pertemuan: {
      select: {
         nama: true,
         termasuk_ujian: true,
      },
   },
   jam_mulai: {
      select: {
         waktu: true,
      },
   },
   jam_selesai: {
      select: {
         waktu: true,
      },
   },
   ruang_kuliah: {
      select: {
         kode: true,
         nama: true,
      },
   },
   kelas_kuliah_dosen_pengajar: {
      select: {
         nama_dosen_pengajar: true,
      },
   },
} satisfies Prisma.kelas_kuliah_jadwalSelect;

export const toPertemuan = (item: Prisma.kelas_kuliah_jadwalGetPayload<{ select: typeof selectPertemuan }>) => ({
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
type JadwalRutin = Pick<Pertemuan, "hari" | "nama_hari" | "jam_mulai" | "jam_selesai" | "ruang" | "jenis_pertemuan"> & {
   jumlah_pertemuan: number;
};

/**
 * Kelas kuliah tidak punya kolom hari dan jam tetap, jadi jadwal rutin diambil dari kombinasi
 * hari, jam, dan ruang yang paling sering muncul. Ujian diabaikan kecuali semua pertemuan adalah ujian.
 * Jika seri, dipilih yang muncul lebih dulu.
 */
export const getJadwalRutin = (pertemuan: Pertemuan[]): JadwalRutin | null => {
   const reguler = pertemuan.filter((item) => !item.termasuk_ujian);
   const kelompok = new Map<string, JadwalRutin>();

   for (const { hari, nama_hari, jam_mulai, jam_selesai, ruang, jenis_pertemuan } of reguler.length > 0 ? reguler : pertemuan) {
      const key = [hari, jam_mulai, jam_selesai, ruang?.kode].join("|");
      const rutin = kelompok.get(key) ?? { hari, nama_hari, jam_mulai, jam_selesai, ruang, jenis_pertemuan, jumlah_pertemuan: 0 };

      rutin.jumlah_pertemuan += 1;
      kelompok.set(key, rutin);
   }

   // sort() stabil, sehingga urutan kemunculan tetap berlaku saat jumlahnya sama.
   return [...kelompok.values()].sort((a, b) => b.jumlah_pertemuan - a.jumlah_pertemuan)[0] ?? null;
};
