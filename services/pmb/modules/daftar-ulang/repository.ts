import { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import { nimBerikutnya, rentangPrefix, susunJawabanAdmin, type HasilTerbit, type JawabanAdmin, type PertanyaanPeriode } from "./aturan";

type Db = PrismaClient | Prisma.TransactionClient;

/** Baris pengaturan prodi (sumber prefix NIM) untuk periode + jenis program + prodi diterima; harus tepat satu. */
export const getBarisProdiDiterimaRepository = async (
   prisma: Db,
   p: { id_periode_pendaftaran: string; id_jenis_program_periode_pendaftaran: string; id_program_studi: string },
) => {
   const rows = await prisma.program_studi_pendaftaran.findMany({
      where: {
         id_periode_pendaftaran: p.id_periode_pendaftaran,
         id_jenis_program_periode_pendaftaran: p.id_jenis_program_periode_pendaftaran,
         id_program_studi: p.id_program_studi,
      },
      select: { id: true, prefix_nim: true, jumlah_urut_nim: true, program_studi: { select: { nama: true } } },
   });
   return rows.map((r) => ({ id: r.id, prefix_nim: r.prefix_nim.toString(), jumlah_urut_nim: Number(r.jumlah_urut_nim), nama_prodi: r.program_studi.nama ?? "" }));
};

export type { PertanyaanPeriode };

/** Kuesioner yang dipakai periode, urut kode pertanyaan lalu kode pilihan. */
export const getPertanyaanPeriodeRepository = async (prisma: Db, id_periode_pendaftaran: string): Promise<PertanyaanPeriode[]> => {
   const rows = await prisma.kuesioner_pendaftaran.findMany({
      where: { id_periode_pendaftaran },
      select: {
         kuesioner_pmb: {
            select: {
               id: true,
               kode: true,
               pertanyaan: true,
               jenis_pertanyaan: true,
               wajib: true,
               pilihan_jawaban_kuesioner_pmb: { select: { id: true, kode: true, nama: true }, orderBy: { kode: "asc" } },
            },
         },
      },
   });
   return rows
      .map(({ kuesioner_pmb: k }) => ({
         id: k.id,
         kode: k.kode,
         pertanyaan: k.pertanyaan,
         jenis: k.jenis_pertanyaan,
         wajib: k.wajib !== "TIDAK",
         pilihan: k.pilihan_jawaban_kuesioner_pmb.map((x) => x.id),
         pilihan_detail: k.pilihan_jawaban_kuesioner_pmb,
      }))
      .sort((a, b) => a.kode.localeCompare(b.kode));
};

export type { HasilTerbit };

type BarisKunci = { id: string; lunas_pada: Date | null; aktif: string | null; prefix_nim: string; jumlah_urut_nim: number; nama_prodi: string | null };

/**
 * Tandai lunas satu pendaftar dan terbitkan NIM dalam satu transaksi. Baris daftar ulang dikunci `FOR UPDATE`;
 * penomoran dikunci per prefix lewat advisory lock karena prefix sama bisa dipakai beberapa baris prodi.
 * Raw SQL: Prisma tidak punya FOR UPDATE, advisory lock, maupun UNION. Semua nilai dikirim sebagai parameter.
 */
export const terbitkanNimRepository = async (prisma: PrismaClient, p: { id_pendaftar: string; catatan: string; user: string | null }): Promise<HasilTerbit> =>
   prisma.$transaction(async (tx) => {
      const [row] = await tx.$queryRaw<BarisKunci[]>`
         SELECT d.id, d.lunas_pada, p.aktif::text AS aktif, psp.prefix_nim::text AS prefix_nim,
                psp.jumlah_urut_nim::int AS jumlah_urut_nim, ps.nama AS nama_prodi
           FROM daftar_ulang_pendaftar d
           JOIN pendaftar p ON p.id = d.id_pendaftar
           JOIN program_studi_pendaftaran psp ON psp.id = d.id_program_studi_pendaftaran
           JOIN program_studi ps ON ps.id = psp.id_program_studi
          WHERE d.id_pendaftar = ${p.id_pendaftar}::uuid
            FOR UPDATE OF d`;
      if (!row) return { status: "GAGAL", pesan: "Belum mengonfirmasi daftar ulang." } as const;
      if (row.lunas_pada) return { status: "SUDAH" } as const;
      if (row.aktif === "TIDAK") return { status: "GAGAL", pesan: "Pendaftar nonaktif." } as const;

      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`nim:${row.prefix_nim}`}))`;
      const pola = `${row.prefix_nim}%`;
      const { bawah, atas } = rentangPrefix(Number(row.prefix_nim));
      const rentang = atas === null ? Prisma.sql`nim >= ${bawah}` : Prisma.sql`nim >= ${bawah} AND nim < ${atas}`;
      const ada = await tx.$queryRaw<{ nim: string }[]>`
         SELECT nim FROM daftar_ulang_pendaftar WHERE ${rentang} AND nim LIKE ${pola}
         UNION ALL
         SELECT nim FROM riwayat_pendidikan WHERE ${rentang} AND nim LIKE ${pola}
         UNION ALL
         SELECT nim FROM pembatalan_nim_pendaftar WHERE ${rentang} AND nim LIKE ${pola}`;
      const nim = nimBerikutnya(row.prefix_nim, row.jumlah_urut_nim, ada.map((x) => x.nim));
      if (!nim) return { status: "GAGAL", pesan: `Nomor urut NIM prodi ${row.nama_prodi ?? ""} sudah habis.` } as const;

      await tx.daftar_ulang_pendaftar.update({
         where: { id: row.id },
         data: { lunas_pada: new Date(), lunas_oleh: p.user, catatan_pembayaran: p.catatan, nim, update_at: new Date(), user_modified: p.user },
      });
      return { status: "LUNAS", nim } as const;
   });

export type HasilBatal = "DIBATALKAN" | "TIDAK_ADA" | "SUDAH_LUNAS";

/**
 * Batalkan konfirmasi yang belum lunas: hapus baris daftar ulang dan jawaban kuesionernya. Bila jenis program diisi,
 * pendaftar jenis program lain dianggap tidak ada. Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE).
 */
export const batalkanDaftarUlangRepository = async (
   prisma: PrismaClient,
   p: { id_pendaftar: string; id_jenis_program_periode_pendaftaran?: string },
): Promise<HasilBatal> =>
   prisma.$transaction(async (tx) => {
      const [row] = await tx.$queryRaw<{ id: string; lunas_pada: Date | null; id_jpp: string }[]>`
         SELECT d.id, d.lunas_pada, p.id_jenis_program_periode_pendaftaran AS id_jpp
           FROM daftar_ulang_pendaftar d JOIN pendaftar p ON p.id = d.id_pendaftar
          WHERE d.id_pendaftar = ${p.id_pendaftar}::uuid FOR UPDATE OF d`;
      if (!row) return "TIDAK_ADA";
      if (p.id_jenis_program_periode_pendaftaran && row.id_jpp !== p.id_jenis_program_periode_pendaftaran) return "TIDAK_ADA";
      if (row.lunas_pada) return "SUDAH_LUNAS";
      await tx.jawaban_kuesioner_pendaftar.deleteMany({ where: { id_pendaftar: p.id_pendaftar } });
      await tx.daftar_ulang_pendaftar.delete({ where: { id: row.id } });
      return "DIBATALKAN";
   });

/** Jawaban kuesioner seorang pendaftar beserta pertanyaan periodenya; `null` bila pendaftar tidak ada. */
export const jawabanPendaftarRepository = async (
   prisma: Db,
   id_pendaftar: string,
): Promise<{ id_jenis_program_periode_pendaftaran: string; jawaban: JawabanAdmin[] } | null> => {
   const pendaftar = await prisma.pendaftar.findUnique({
      where: { id: id_pendaftar },
      select: {
         id_periode_pendaftaran: true,
         id_jenis_program_periode_pendaftaran: true,
         jawaban_kuesioner_pendaftar: { select: { id_kuesioner_pmb: true, id_pilihan_jawaban_kuesioner_pmb: true, jawaban_teks: true } },
      },
   });
   if (!pendaftar) return null;
   const pertanyaan = await getPertanyaanPeriodeRepository(prisma, pendaftar.id_periode_pendaftaran);
   return {
      id_jenis_program_periode_pendaftaran: pendaftar.id_jenis_program_periode_pendaftaran,
      jawaban: susunJawabanAdmin(pertanyaan, pendaftar.jawaban_kuesioner_pendaftar),
   };
};
