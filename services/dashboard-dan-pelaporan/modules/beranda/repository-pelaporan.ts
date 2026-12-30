import type { PrismaClient } from "../../../../generated/prisma/client";
import { prodiWhere, type Lingkup } from "./repository";

/** Seorang mahasiswa hanya punya satu `status_semester` per periode, jadi jumlah mahasiswanya sama dengan jumlah AKM. */
export async function getDataPelaporan(prisma: PrismaClient, lingkup: Lingkup) {
   const [prodi, akm, idFeeder] = await Promise.all([
      prisma.program_studi.findMany({
         where: prodiWhere(lingkup),
         select: { id: true, nama: true, nama_singkat: true, id_prodi_feeder: true, tingkat_pend: { select: { jenjang: true } } },
      }),
      prisma.riwayat_pendidikan.groupBy({
         by: ["id_prodi"],
         where: { program_studi: prodiWhere(lingkup), status_semester: { some: { id_semester: lingkup.id_periode } } },
         _count: { _all: true },
      }),
      prisma.program_studi.findMany({ where: { id_prodi_feeder: { not: null } }, select: { id_prodi_feeder: true } }),
   ]);
   return { prodi, akm, idFeeder: [...new Set(idFeeder.flatMap(({ id_prodi_feeder: id }) => id ?? []))] };
}
