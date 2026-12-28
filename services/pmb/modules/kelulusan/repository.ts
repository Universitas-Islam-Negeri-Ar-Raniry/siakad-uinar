import { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import { DateHelper } from "../../helpers/date";
import { kunciKelulusan, statusPengumuman } from "./aturan";

type Db = PrismaClient | Prisma.TransactionClient;

/** Tanggal lokal (Asia/Jakarta) hari ini, `YYYY-MM-DD`. */
export const hariIniLokal = () => DateHelper.toISODate(new Date()) ?? "";

/** Status penetapan kelulusan satu jenis program periode, beserta tanggal pengumuman periodenya. */
export const getPenetapanRepository = async (prisma: Db, id_jenis_program_periode_pendaftaran: string) => {
   const row = await prisma.jenis_program_periode_pendaftaran.findUnique({
      where: { id: id_jenis_program_periode_pendaftaran },
      select: {
         id: true,
         id_periode_pendaftaran: true,
         kelulusan_ditetapkan_pada: true,
         kelulusan_ditetapkan_oleh: true,
         jenis_program: { select: { nama: true } },
         periode_pendaftaran: { select: { tanggal_pengumuman: true } },
      },
   });
   if (!row) return null;
   const tanggal_pengumuman = DateHelper.toISODate(row.periode_pendaftaran.tanggal_pengumuman);
   const dasar = { tanggal_pengumuman, ditetapkan_pada: row.kelulusan_ditetapkan_pada, hari: hariIniLokal() };
   return {
      ...row,
      tanggal_pengumuman,
      terkunci: kunciKelulusan(dasar),
      diumumkan: statusPengumuman(dasar) === "DIUMUMKAN",
   };
};
