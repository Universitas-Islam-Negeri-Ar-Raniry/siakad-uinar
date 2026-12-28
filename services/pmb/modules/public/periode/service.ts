import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { toJadwalSeleksi } from "./jadwal";
import { getAllAktifRepository, getDetailAktifRepository, PeriodePublikRow } from "./repository";

/** Bentuk respons mengikuti tipe PeriodePendaftaranPublik di pmb-frontend. */
const toPublik = (row: PeriodePublikRow) => ({
   id: row.id,
   id_periode: row.id_periode.toString(),
   jalur: row.jalur_pendaftaran,
   gelombang: row.gelombang.nama,
   sistem_kuliah: row.sistem_kuliah.nama,
   jenjang: row.tingkat_pend.jenjang,
   status: "aktif" as const,
   tanggal_mulai: DateHelper.toISODate(row.tanggal_mulai),
   tanggal_berakhir: DateHelper.toISODate(row.tanggal_berakhir),
   tanggal_akhir_finalisasi: DateHelper.toISODate(row.tanggal_akhir_finalisasi),
   tanggal_awal_daftar_ulang: DateHelper.toISODate(row.tanggal_awal_daftar_ulang),
   tanggal_akhir_daftar_ulang: DateHelper.toISODate(row.tanggal_akhir_daftar_ulang),
   buka_kip_kuliah: row.buka_kip_kuliah === "IYA",
   buka_beasiswa: row.buka_beasiswa === "IYA",
   khusus_klaim: row.khusus_klaim === "IYA",
   program: row.jenis_program_periode_pendaftaran.map((jp) => ({
      id: jp.id,
      jenis_program: jp.jenis_program.nama,
      tarif_formulir: jp.tarif_formulir[0] ? Number(jp.tarif_formulir[0].nominal) : null,
      prodi: jp.program_studi_pendaftaran.map(({ program_studi: ps }) => ({
         id: ps.id,
         nama: ps.nama,
         jenjang: ps.tingkat_pend.jenjang,
      })),
   })),
   syarat: row.syarat_pendaftaran.map((s) => s.syarat_seleksi.nama),
   jadwal_seleksi: toJadwalSeleksi(row.jadwal_seleksi_pendaftaran),
});

export const getAllService = async (prisma: PrismaClient, _request: FastifyRequest, reply: FastifyReply) => {
   const rows = await getAllAktifRepository(prisma);
   return reply.send({ success: true, data: rows.map(toPublik) });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id } = request.params as { id: string };
   const row = await getDetailAktifRepository(prisma, id);

   if (!row) {
      return reply.status(404).send({ success: false, message: "Periode pendaftaran tidak ditemukan." });
   }

   return reply.send({ success: true, data: toPublik(row) });
};
