import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { getIdPesertaLayakRepository } from "../../pengaturan/jadwal-seleksi/ruang";
import { muatData } from "../../pengaturan/periode-pendaftaran/kelulusan";
import { getJenisProgramKlaimRepository } from "../../pengaturan/periode-pendaftaran/repository";
import { prodiTanpaKuota, TANPA_TAHAPAN } from "../aturan";
import { getPenetapanRepository } from "../repository";
import { alasanKunciRekomendasi, barisRekomendasi, rekomendasiKePilihan, urutkanBaris, type BarisRekomendasi } from "./aturan";

type Db = PrismaClient | Prisma.TransactionClient;

/** Id `jenis_program_periode_pendaftaran` dari pasangan periode + jenis program, `null` bila tidak ada. */
export const getJenisProgramPeriodeRepository = async (prisma: Db, id_periode_pendaftaran: string, id_jenis_program: string): Promise<string | null> => {
   const row = await prisma.jenis_program_periode_pendaftaran.findUnique({
      where: { id_periode_pendaftaran_id_jenis_program: { id_periode_pendaftaran, id_jenis_program } },
      select: { id: true },
   });
   return row?.id ?? null;
};

/**
 * Jenis program periode yang punya pendaftar final, opsional dibatasi periode dan/atau jenis program.
 * Urut periode terbaru dulu, lalu nama jenis program.
 */
export const getDaftarJenisProgramRepository = async (prisma: Db, f: { id_periode_pendaftaran?: string; id_jenis_program?: string }): Promise<string[]> => {
   const rows = await prisma.jenis_program_periode_pendaftaran.findMany({
      where: {
         ...(f.id_periode_pendaftaran ? { id_periode_pendaftaran: f.id_periode_pendaftaran } : {}),
         ...(f.id_jenis_program ? { id_jenis_program: f.id_jenis_program } : {}),
         pendaftar: { some: { finalisasi_data: "IYA", aktif: "IYA" } },
      },
      select: { id: true },
      orderBy: [{ periode_pendaftaran: { tanggal_mulai: "desc" } }, { jenis_program: { nama: "asc" } }, { id: "asc" }],
   });
   return rows.map((r) => r.id);
};

/** Kunci baris jenis program periode sampai transaksi selesai. Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE). */
export const kunciJenisProgramRepository = async (tx: Prisma.TransactionClient, id_jpp: string) => {
   await tx.$queryRaw`SELECT id FROM jenis_program_periode_pendaftaran WHERE id = ${id_jpp}::uuid FOR UPDATE`;
};

/** Peserta layak satu jenis program beserta usulan, saran, dan rekomendasi tersimpan. */
export const getDataRekomendasiRepository = async (prisma: Db, id_jpp: string) => {
   const jpp = await getPenetapanRepository(prisma, id_jpp);
   if (!jpp) return null;

   const [{ prodi, pendaftar, usulan }, klaim] = await Promise.all([muatData(prisma, jpp), getJenisProgramKlaimRepository(prisma, id_jpp)]);
   const kuota_kosong = prodiTanpaKuota(prodi);
   const tanpa_tahapan = usulan.length > 0 && usulan.every((u) => u.alasan === TANPA_TAHAPAN);
   const alasan_kunci = alasanKunciRekomendasi({ terkunci: jpp.terkunci, khusus_klaim: klaim?.periode_pendaftaran.khusus_klaim });
   const lingkup = {
      id_jenis_program_periode_pendaftaran: jpp.id,
      id_periode_pendaftaran: jpp.id_periode_pendaftaran,
      jenis_program: jpp.jenis_program.nama,
      terkunci: alasan_kunci !== null,
      saranAktif: kuota_kosong.length === 0,
   };

   const byId = new Map(pendaftar.map((p) => [p.id, p]));
   const kuota = new Map(prodi.map((x) => [x.id_program_studi, x.kuota]));
   const rows: BarisRekomendasi[] = [];
   for (const u of usulan) {
      const p = byId.get(u.id_pendaftar);
      if (!p) continue;
      rows.push(
         barisRekomendasi(
            u,
            {
               kode_pendaftar: p.kode_pendaftar,
               nama_mahasiswa: p.nama_mahasiswa,
               pilihan: p.pilihan_prodi_pendaftar.map((x) => ({
                  id: x.id,
                  pilihan_ke: Number(x.pilihan_ke),
                  id_program_studi: x.id_program_studi,
                  nama: x.program_studi.nama,
                  rekomendasi: x.rekomendasi,
                  status_lulus: x.status_lulus,
                  kuota: kuota.get(x.id_program_studi) ?? null,
               })),
            },
            lingkup,
         ),
      );
   }

   return { jpp, prodi, kuota_kosong, tanpa_tahapan, alasan_kunci, rows: urutkanBaris(rows) };
};

/** Pendaftar beserta jenis program periodenya dan prodi pilihannya. */
export const getPendaftarRepository = async (prisma: Db, id_pendaftar: string) =>
   prisma.pendaftar.findUnique({
      where: { id: id_pendaftar },
      select: {
         id: true,
         id_periode_pendaftaran: true,
         id_jenis_program_periode_pendaftaran: true,
         pilihan_prodi_pendaftar: { select: { id_program_studi: true } },
      },
   });

/** Prodi yang dibuka pada jenis program periode. */
export const getProdiDibukaRepository = async (prisma: Db, id_jpp: string): Promise<string[]> => {
   const rows = await prisma.program_studi_pendaftaran.findMany({ where: { id_jenis_program_periode_pendaftaran: id_jpp }, select: { id_program_studi: true } });
   return rows.map((r) => r.id_program_studi);
};

export const isPesertaLayakRepository = async (prisma: Db, jpp: { id_periode_pendaftaran: string; id: string }, id_pendaftar: string) => {
   const layak = await getIdPesertaLayakRepository(prisma, { id_periode_pendaftaran: jpp.id_periode_pendaftaran, id_jenis_program_periode_pendaftaran: jpp.id });
   return layak.includes(id_pendaftar);
};

/**
 * Tulis ulang rekomendasi pendaftar: semua pilihan `TIDAK`, lalu `IYA` di satu pilihan per pendaftar
 * (prodi yang sama dengan `pilihan_ke` terkecil). Tiga query, berapa pun jumlah pendaftarnya.
 */
export const tulisRekomendasiRepository = async (
   tx: Prisma.TransactionClient,
   target: { id_pendaftar: string; id_program_studi: string | null }[],
   user?: string,
) => {
   if (target.length === 0) return;
   const prodiById = new Map(target.map((t) => [t.id_pendaftar, t.id_program_studi]));
   const pilihan = await tx.pilihan_prodi_pendaftar.findMany({
      where: { id_pendaftar: { in: [...prodiById.keys()] } },
      select: { id: true, id_pendaftar: true, pilihan_ke: true, id_program_studi: true },
   });
   const perPendaftar = new Map<string, { id: string; pilihan_ke: number; id_program_studi: string }[]>();
   for (const p of pilihan) {
      const daftar = perPendaftar.get(p.id_pendaftar) ?? [];
      daftar.push({ id: p.id, pilihan_ke: Number(p.pilihan_ke), id_program_studi: p.id_program_studi });
      perPendaftar.set(p.id_pendaftar, daftar);
   }
   const iya = [...perPendaftar].flatMap(([id, daftar]) =>
      rekomendasiKePilihan(daftar, prodiById.get(id) ?? null)
         .filter((x) => x.rekomendasi === "IYA")
         .map((x) => x.id),
   );

   const audit = { update_at: new Date(), user_modified: user };
   await tx.pilihan_prodi_pendaftar.updateMany({ where: { id_pendaftar: { in: [...prodiById.keys()] } }, data: { rekomendasi: "TIDAK", ...audit } });
   if (iya.length) await tx.pilihan_prodi_pendaftar.updateMany({ where: { id: { in: iya } }, data: { rekomendasi: "IYA", ...audit } });
};
