import type { FastifyReply, FastifyRequest } from "fastify";
import type { PrismaClient } from "../../../../../generated/prisma/client";
import { getIdPeriodeAktif } from "../../../helpers/periode";
import { getJadwalRutin, toPertemuan } from "../../../helpers/pertemuan";
import { sendUnauthorized } from "../../../helpers/respons";
import { getJadwalSemesterRepository } from "./repository";

type KelasKuliah = Awaited<ReturnType<typeof getJadwalSemesterRepository>>[number];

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
