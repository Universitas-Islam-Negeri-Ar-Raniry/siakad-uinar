import type { FastifyReply, FastifyRequest } from "fastify";
import type { PrismaClient } from "../../../../../generated/prisma/client";
import { formatTanggal } from "../../../helpers/date";
import { getIdPeriodeAktif } from "../../../helpers/periode";
import { getJadwalRutin, toPertemuan } from "../../../helpers/pertemuan";
import { formatProgramStudi } from "../../../helpers/program-studi";
import { sendNotFound, sendUnauthorized } from "../../../helpers/respons";
import { getAllRepository, getDetailRepository, getJumlahPesertaRepository } from "./repository";

type Daftar = Awaited<ReturnType<typeof getAllRepository>>[number];
type Detail = NonNullable<Awaited<ReturnType<typeof getDetailRepository>>>;

const toDaftar = (kelas: Daftar, peserta: number) => ({
   id: kelas.id,
   nama: kelas.nama,
   kapasitas: Number(kelas.kapasitas),
   peserta,
   semester: Number(kelas.matakuliah_kurikulum.semester),
   status_matakuliah: kelas.matakuliah_kurikulum.status,
   mode_kelas: kelas.mode_kelas.nama,
   mbkm: kelas.is_mbkm === "IYA",
   tahun_kurikulum: Number(kelas.tahun_kurikulum.tahun),
   matakuliah: kelas.matakuliah,
   program_studi: formatProgramStudi(kelas.program_studi),
   dosen: kelas.kelas_kuliah_dosen_pengajar,
   jadwal: getJadwalRutin(kelas.kelas_kuliah_jadwal.map(toPertemuan)),
   nilai_dikunci: kelas.kunci_nilai === "IYA",
});

const toPeserta = ({ id, krs: { status, riwayat_pendidikan } }: Detail["krs_detail"][number]) => ({
   id,
   nim: riwayat_pendidikan.nim,
   nama: riwayat_pendidikan.mahasiswa?.nama_mahasiswa ?? null,
   program_studi: formatProgramStudi(riwayat_pendidikan.program_studi),
   // Empat digit pertama id periode adalah tahunnya: 20241 berarti 2024 ganjil.
   angkatan: Math.floor(Number(riwayat_pendidikan.id_periode_masuk) / 10),
   status_krs: status,
});

const toDetail = (kelas: Detail) => ({
   id: kelas.id,
   nama: kelas.nama,
   kapasitas: Number(kelas.kapasitas),
   jumlah_pertemuan: Number(kelas.jumlah_pertemuan),
   tanggal_mulai: kelas.tanggal_mulai && formatTanggal(kelas.tanggal_mulai),
   tanggal_selesai: kelas.tanggal_selesai && formatTanggal(kelas.tanggal_selesai),
   periode: kelas.periode.nama,
   matakuliah: kelas.matakuliah,
   program_studi: formatProgramStudi(kelas.program_studi),
   semester: Number(kelas.matakuliah_kurikulum.semester),
   tahun_kurikulum: Number(kelas.tahun_kurikulum.tahun),
   sistem_kuliah: kelas.sistem_kuliah.nama,
   mode_kelas: kelas.mode_kelas.nama,
   dosen: kelas.kelas_kuliah_dosen_pengajar,
   peserta: kelas.krs_detail.map(toPeserta),
   pertemuan: kelas.kelas_kuliah_jadwal.map(toPertemuan),
});

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nip = request.user?.preferred_username;

   if (!nip) {
      return sendUnauthorized(reply);
   }

   const query = request.query as { id_periode?: number };
   const idPeriode = query.id_periode ?? (await getIdPeriodeAktif(prisma));
   const results = idPeriode ? await getAllRepository(prisma, { nip, id_periode: idPeriode }) : [];
   const jumlahPeserta = await getJumlahPesertaRepository(
      prisma,
      results.map((kelas) => kelas.id),
   );
   const peserta = new Map(jumlahPeserta.map((item) => [item.id_kelas_kuliah, item._count]));

   return reply.send({
      success: true,
      data: results.map((kelas) => toDaftar(kelas, peserta.get(kelas.id) ?? 0)),
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nip = request.user?.preferred_username;

   if (!nip) {
      return sendUnauthorized(reply);
   }

   const { id } = request.params as { id: string };
   const data = await getDetailRepository(prisma, { nip, id });

   if (!data) {
      return sendNotFound(reply);
   }

   return reply.send({
      success: true,
      data: toDetail(data),
   });
};
