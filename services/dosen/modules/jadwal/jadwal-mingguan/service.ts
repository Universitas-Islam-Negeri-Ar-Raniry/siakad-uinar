import type { FastifyReply, FastifyRequest } from "fastify";
import type { PrismaClient } from "../../../../../generated/prisma/client";
import { formatJam, formatTanggal, getRentangMinggu } from "../../../helpers/date";
import { sendUnauthorized } from "../../../helpers/respons";
import { getJadwalMingguanRepository } from "./repository";

type Jadwal = Awaited<ReturnType<typeof getJadwalMingguanRepository>>[number];

const toJadwal = (item: Jadwal) => ({
   id: item.id,
   sesi: Number(item.sesi),
   tanggal: formatTanggal(item.tanggal),
   status_jadwal: item.status_jadwal,
   rencana_materi: item.rencana_materi,
   jenis_pertemuan: item.jenis_pertemuan.nama,
   jam_mulai: item.jam_mulai && formatJam(item.jam_mulai.waktu),
   jam_selesai: item.jam_selesai && formatJam(item.jam_selesai.waktu),
   ruang: item.ruang_kuliah,
   matakuliah: item.kelas_kuliah.matakuliah,
   kelas: item.kelas_kuliah.nama,
});

export const getJadwalMingguanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nip = request.user?.preferred_username;

   if (!nip) {
      return sendUnauthorized(reply);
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

   const jadwal = await getJadwalMingguanRepository(prisma, {
      nip,
      tanggal_mulai: new Date(minggu.mulai),
      tanggal_selesai: new Date(minggu.selesai),
   });

   return reply.send({
      success: true,
      data: {
         minggu,
         jadwal: jadwal.map(toJadwal),
      },
   });
};
