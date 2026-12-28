import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";

/** Jadwal tahapan seleksi periode (satu jadwal per tahapan per jenis program) beserta ruangnya; aman untuk publik. */
export const selectJadwalSeleksi = {
   select: {
      id: true,
      tanggal_mulai: true,
      tanggal_selesai: true,
      jam_mulai: true,
      jam_selesai: true,
      seleksi_pendaftaran: {
         select: { urutan: true, jenis_seleksi: { select: { nama: true, menggunakan_ruangan: true } } },
      },
      id_seleksi_pendaftaran: true,
      id_jenis_program_periode_pendaftaran: true,
      jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
      ruang_jadwal_seleksi: { select: { ruang_kuliah: { select: { kode: true, nama: true } } }, orderBy: { urutan: "asc" } },
   },
   orderBy: [{ seleksi_pendaftaran: { urutan: "asc" } }, { tanggal_mulai: "asc" }, { jam_mulai: "asc" }],
} satisfies Prisma.periode_pendaftaran$jadwal_seleksi_pendaftaranArgs;

type JadwalRow = Prisma.jadwal_seleksi_pendaftaranGetPayload<typeof selectJadwalSeleksi>;

/**
 * Kolom TIME dibaca Prisma sebagai tanggal 1970-01-01 dengan jam apa adanya di UTC, jadi "HH:MM" diambil langsung
 * dari string ISO. Ekstensi Prisma bisa sudah mengubah Date menjadi string ISO.
 */
const jam = (v: Date | string) => String(v instanceof Date ? v.toISOString() : v).slice(11, 16);

/** Nama ruang jadwal digabung ", " sesuai urutan pengisian; null bila tahapan tidak memakai ruang atau belum ada ruang. */
const namaRuang = (j: JadwalRow) =>
   j.seleksi_pendaftaran.jenis_seleksi.menggunakan_ruangan === "IYA"
      ? j.ruang_jadwal_seleksi.map((r) => r.ruang_kuliah.nama ?? r.ruang_kuliah.kode).join(", ") || null
      : null;

export const toJadwalSeleksi = (rows: JadwalRow[]) =>
   rows.map((j) => ({
      id: j.id,
      urutan: Number(j.seleksi_pendaftaran.urutan),
      nama: j.seleksi_pendaftaran.jenis_seleksi.nama,
      jenis_program: j.jenis_program_periode_pendaftaran.jenis_program.nama,
      tanggal_mulai: DateHelper.toISODate(j.tanggal_mulai),
      tanggal_selesai: DateHelper.toISODate(j.tanggal_selesai),
      jam_mulai: jam(j.jam_mulai),
      jam_selesai: jam(j.jam_selesai),
      ruang: namaRuang(j),
   }));

/**
 * Tahapan seleksi untuk satu pendaftar: semua tahapan pada periodenya, masing-masing dengan jadwal untuk jenis program
 * pendaftar; `jadwal` null bila panitia belum menjadwalkan tahapan tersebut untuk jenis program itu.
 */
export const getTahapanSeleksiRepository = async (
   prisma: PrismaClient,
   id_periode_pendaftaran: string,
   id_jenis_program_periode_pendaftaran: string,
) => {
   const [tahapan, rows] = await Promise.all([
      prisma.seleksi_pendaftaran.findMany({
         where: { id_periode_pendaftaran },
         select: { id: true, urutan: true, jenis_seleksi: { select: { nama: true } } },
         orderBy: { urutan: "asc" },
      }),
      prisma.jadwal_seleksi_pendaftaran.findMany({
         where: { id_periode_pendaftaran, id_jenis_program_periode_pendaftaran },
         ...selectJadwalSeleksi,
      }),
   ]);

   const jadwal = toJadwalSeleksi(rows);
   const jadwalBySeleksi = new Map(rows.map((row, index) => [row.id_seleksi_pendaftaran, jadwal[index]]));

   return tahapan.map((item) => ({
      id: item.id,
      urutan: Number(item.urutan),
      nama: item.jenis_seleksi.nama,
      jadwal: jadwalBySeleksi.get(item.id) ?? null,
   }));
};
