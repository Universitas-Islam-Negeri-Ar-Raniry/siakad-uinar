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
