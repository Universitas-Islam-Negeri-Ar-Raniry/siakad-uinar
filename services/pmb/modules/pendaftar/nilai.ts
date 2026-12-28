import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../generated/prisma/client";
import { statusDaftarUlang } from "../daftar-ulang/aturan";
import { nilaiAkhir } from "../kelulusan/aturan";
import { getPenetapanRepository } from "../kelulusan/repository";
import { getTahapanRepository } from "../pengaturan/periode-pendaftaran/kelulusan";

/** Nilai per tahapan, nilai akhir, dan keputusan kelulusan tersimpan satu pendaftar (detail admin). */
export const getNilaiPendaftarService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as { id_pendaftar: string };
   const pendaftar = await prisma.pendaftar.findUnique({
      where: { id: id_pendaftar },
      select: {
         id_periode_pendaftaran: true,
         id_jenis_program_periode_pendaftaran: true,
         nilai_seleksi_pendaftar: { select: { id_jadwal_seleksi_pendaftaran: true, hadir: true, nilai: true } },
         pilihan_prodi_pendaftar: { where: { status_lulus: "DITERIMA" }, select: { program_studi: { select: { nama: true } } } },
         daftar_ulang_pendaftar: { select: { dikonfirmasi_pada: true, lunas_pada: true, nim: true, catatan_pembayaran: true } },
      },
   });
   if (!pendaftar) return reply.status(404).send({ success: false, message: "Data pendaftar tidak ditemukan." });

   const [tahapan, penetapan] = await Promise.all([
      getTahapanRepository(prisma, { id: pendaftar.id_jenis_program_periode_pendaftaran, id_periode_pendaftaran: pendaftar.id_periode_pendaftaran }),
      getPenetapanRepository(prisma, pendaftar.id_jenis_program_periode_pendaftaran),
   ]);
   const baris = new Map(pendaftar.nilai_seleksi_pendaftar.map((n) => [n.id_jadwal_seleksi_pendaftaran, n]));
   const rinci = tahapan.map((t) => {
      const n = baris.get(t.id_jadwal);
      return {
         nama: t.nama,
         bernilai: t.bernilai,
         persentase: t.persentase,
         wajib: t.wajib,
         hadir: n ? n.hadir === "IYA" : null,
         nilai: n?.nilai == null ? null : Number(n.nilai),
      };
   });
   const bernilai = tahapan.filter((t) => t.bernilai);
   const akhir = bernilai.length
      ? nilaiAkhir(
           tahapan,
           tahapan.map((t) => {
              const n = baris.get(t.id_jadwal);
              const hadir = n ? n.hadir === "IYA" : true;
              return { id_jadwal: t.id_jadwal, hadir, nilai: t.bernilai ? (n?.nilai == null ? null : Number(n.nilai)) : 0 };
           }),
        )
      : { nilai: null, alasan: "Tidak ada tahapan bernilai." };

   return reply.send({
      success: true,
      data: {
         tahapan: rinci,
         nilai_akhir: akhir.nilai,
         alasan: akhir.alasan,
         keputusan: penetapan?.kelulusan_ditetapkan_pada
            ? { ditetapkan_pada: penetapan.kelulusan_ditetapkan_pada, prodi: pendaftar.pilihan_prodi_pendaftar[0]?.program_studi.nama ?? null }
            : null,
         daftar_ulang: pendaftar.daftar_ulang_pendaftar ? { status: statusDaftarUlang(pendaftar.daftar_ulang_pendaftar), ...pendaftar.daftar_ulang_pendaftar } : null,
      },
   });
};
