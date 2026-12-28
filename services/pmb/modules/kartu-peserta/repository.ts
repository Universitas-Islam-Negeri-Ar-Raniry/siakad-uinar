import { PrismaClient } from "../../../../generated/prisma/client";

/**
 * Jadwal tahapan untuk jenis program pendaftar beserta ruang tempat pendaftar ditempatkan.
 * Tahapan yang tidak memakai ruang dianggap sudah punya ruang (kartu tidak menunggunya).
 */
export const getRuangPesertaPendaftarRepository = async (
   prisma: PrismaClient,
   p: { id: string; id_periode_pendaftaran: string; id_jenis_program_periode_pendaftaran: string },
) => {
   const rows = await prisma.jadwal_seleksi_pendaftaran.findMany({
      where: { id_periode_pendaftaran: p.id_periode_pendaftaran, id_jenis_program_periode_pendaftaran: p.id_jenis_program_periode_pendaftaran },
      select: {
         id: true,
         tanggal_mulai: true,
         tanggal_selesai: true,
         jam_mulai: true,
         jam_selesai: true,
         seleksi_pendaftaran: { select: { jenis_seleksi: { select: { nama: true, menggunakan_ruangan: true } } } },
         ruang_jadwal_seleksi: {
            select: {
               ruang_kuliah: { select: { kode: true, nama: true } },
               peserta_ruang_seleksi: { where: { id_pendaftar: p.id }, select: { id: true } },
            },
         },
      },
      orderBy: [{ seleksi_pendaftaran: { urutan: "asc" } }, { tanggal_mulai: "asc" }],
   });

   return rows.map((j) => {
      const pakaiRuang = j.seleksi_pendaftaran.jenis_seleksi.menggunakan_ruangan === "IYA";
      const ruang = j.ruang_jadwal_seleksi.find((r) => r.peserta_ruang_seleksi.length > 0)?.ruang_kuliah;
      return {
         id_jadwal: j.id,
         nama: j.seleksi_pendaftaran.jenis_seleksi.nama,
         tanggal_mulai: j.tanggal_mulai,
         tanggal_selesai: j.tanggal_selesai,
         jam_mulai: j.jam_mulai,
         jam_selesai: j.jam_selesai,
         punya_ruang: !pakaiRuang || Boolean(ruang),
         ruang: ruang ? [ruang.kode, ruang.nama].filter(Boolean).join(" — ") : null,
      };
   });
};
