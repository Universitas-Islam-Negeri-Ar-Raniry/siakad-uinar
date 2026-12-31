import { randomUUID } from "node:crypto";
import type { PrismaClient } from "../../../../generated/prisma/client";
import { kunciNama } from "./kelulusan";
import { TAHAP_SIDANG, tahapUjian, urutanTahap, type TugasAkhir } from "./tugas-akhir";

/** Batas bawaan Prisma 5 detik terlalu pendek untuk database produksi. */
const BATAS_TRANSAKSI_MS = 60_000;

export type Aturan = {
   id: string;
   /** ID tahap aturan menurut nama tahap. */
   tahap: Map<string, string>;
   /** Tahap sidang, tempat jadwal ujian dipasang. */
   id_tahap_ujian: string | null;
};

export type MahasiswaTa = Awaited<ReturnType<typeof getMahasiswaTaRepository>>[number];

export type BarisTugasAkhir = TugasAkhir & { mahasiswa: MahasiswaTa };

export const getMahasiswaTaRepository = async (prisma: PrismaClient, daftarNim: string[]) =>
   await prisma.riwayat_pendidikan.findMany({
      where: { nim: { in: daftarNim } },
      select: {
         id: true,
         nim: true,
         id_prodi: true,
         program_studi: { select: { id_fakultas: true } },
         _count: { select: { tugas_akhir: true } },
      },
   });

const pilihTahap = {
   orderBy: { urutan: "asc" },
   select: { id: true, apakah_ujian: true, tahap_tugas_akhir: { select: { nama: true } } },
} as const;

type TahapTersimpan = { id: string; apakah_ujian: string; tahap_tugas_akhir: { nama: string } };

const susunAturan = (id: string, tahap: TahapTersimpan[]): Aturan => ({
   id,
   tahap: new Map(tahap.map((item) => [kunciNama(item.tahap_tugas_akhir.nama), item.id])),
   id_tahap_ujian: tahap.find((item) => item.apakah_ujian === "IYA")?.id ?? null,
});

/** Aturan yang dipakai aplikasi untuk mahasiswa ini: prodi, lalu fakultas, lalu universitas, dengan periode terbaru. */
export const getAturanBerlakuRepository = async (prisma: PrismaClient, periodeLama: number) => {
   const aturan = await prisma.aturan_tugas_akhir.findMany({
      where: { id_periode: { not: periodeLama } },
      orderBy: { id_periode: "desc" },
      select: {
         id: true,
         level: true,
         id_program_studi: true,
         id_fakultas: true,
         id_jenis_aktivitas_mahasiswa: true,
         tahap_aturan_tugas_akhir: pilihTahap,
      },
   });

   return (id_jenis: number, mahasiswa: MahasiswaTa): Aturan | null => {
      const sejenis = aturan.filter((item) => item.id_jenis_aktivitas_mahasiswa === id_jenis);
      const ini =
         sejenis.find((item) => item.level === "PROGRAM_STUDI" && item.id_program_studi === mahasiswa.id_prodi) ??
         sejenis.find((item) => item.level === "FAKULTAS" && item.id_fakultas === mahasiswa.program_studi.id_fakultas) ??
         sejenis.find((item) => item.level === "UNIVERSITAS");

      return ini ? susunAturan(ini.id, ini.tahap_aturan_tugas_akhir) : null;
   };
};

/**
 * Aturan khusus data lama: satu per jenis TA, tingkat universitas, di periode paling lama.
 * Aturan dan tahap yang belum ada dibuat.
 */
export const siapkanAturanLamaRepository = async (
   prisma: PrismaClient,
   periodeLama: number,
   id_jenis: number,
   daftarTahap: string[],
   username: string | null,
): Promise<Aturan> => {
   const jejak = { create_at: new Date(), user_modified: username };
   const where = { level: "UNIVERSITAS", id_periode: periodeLama, id_jenis_aktivitas_mahasiswa: id_jenis } as const;
   const { id } =
      (await prisma.aturan_tugas_akhir.findFirst({ where, select: { id: true } })) ??
      (await prisma.aturan_tugas_akhir.create({ data: { ...where, ...jejak }, select: { id: true } }));

   const getTahap = async () => await prisma.tahap_aturan_tugas_akhir.findMany({ where: { id_aturan_tugas_akhir: id }, ...pilihTahap });
   const ada = new Set((await getTahap()).map((item) => kunciNama(item.tahap_tugas_akhir.nama)));
   const kurang = new Map([TAHAP_SIDANG, ...daftarTahap].map((nama) => [kunciNama(nama), nama]));
   const idTahap = new Map(
      (await prisma.tahap_tugas_akhir.findMany({ select: { id: true, nama: true } })).map((item) => [kunciNama(item.nama), item.id]),
   );

   for (const [kunci, nama] of kurang) {
      if (ada.has(kunci)) continue;

      const id_tahap_tugas_akhir =
         idTahap.get(kunci) ?? (await prisma.tahap_tugas_akhir.create({ data: { nama, ...jejak }, select: { id: true } })).id;
      await prisma.tahap_aturan_tugas_akhir.create({
         data: {
            id_aturan_tugas_akhir: id,
            id_tahap_tugas_akhir,
            urutan: urutanTahap(nama),
            apakah_ujian: tahapUjian(nama) ? "IYA" : "TIDAK",
            ...jejak,
         },
      });
   }

   const aturan = susunAturan(id, await getTahap());
   return { ...aturan, id_tahap_ujian: aturan.tahap.get(kunciNama(TAHAP_SIDANG)) ?? null };
};

type Referensi = {
   id_periode: number;
   periodeDikenal: Set<number>;
   ruang: Map<string, string>;
   slot: Map<string, string>;
   aturan: (baris: BarisTugasAkhir) => Aturan;
};

const pilihan = (nilai: boolean) => (nilai ? ("IYA" as const) : ("TIDAK" as const));

/**
 * Menambah TA beserta pembimbing, jadwal sidang, dan pengujinya dalam satu transaksi,
 * karena mahasiswa yang sudah punya TA dilewati saat sinkron diulang.
 */
export const simpanTugasAkhirRepository = async (
   prisma: PrismaClient,
   baris: BarisTugasAkhir[],
   { id_periode, periodeDikenal, ruang, slot, aturan }: Referensi,
   username: string | null,
) => {
   const jejak = { create_at: new Date(), user_modified: username };
   const lengkap = baris.map((item) => ({ ...item, id: randomUUID() as string, aturan: aturan(item) }));
   const sidang = lengkap.flatMap(({ id, aturan: { tahap, id_tahap_ujian }, ujian }) =>
      ujian
         .flatMap((item) => {
            const id_ruang_kuliah = ruang.get(item.kode_ruang);
            const id_tahap = (tahapUjian(item.tahap) && tahap.get(kunciNama(item.tahap))) || id_tahap_ujian;
            return id_ruang_kuliah && id_tahap ? [{ ...item, id_tugas_akhir: id, id_ruang_kuliah, id_tahap }] : [];
         })
         .map((item, putaran) => ({ ...item, putaran })),
   );

   await prisma.$transaction(
      async (tx) => {
         await tx.tugas_akhir.createMany({
            data: lengkap.map((item) => ({
               id: item.id,
               id_riwayat_pendidikan: item.mahasiswa.id,
               judul: item.judul,
               judul_en: item.judul_en,
               topik: item.topik,
               topik_en: item.topik_en,
               tanggal_pengajuan: item.tanggal_pengajuan,
               tanggal_mulai: item.tanggal_mulai,
               tanggal_selesai: item.tanggal_selesai,
               abstrak: item.abstrak,
               tanggal_sk: item.tanggal_sk,
               nomor_sk: item.nomor_sk,
               id_periode_mulai: id_periode,
               id_periode_selesai: item.id_periode_selesai && periodeDikenal.has(item.id_periode_selesai) ? item.id_periode_selesai : null,
               status: item.aktif ? ("AKTIF" as const) : ("SELESAI" as const),
               id_aturan_tugas_akhir: item.aturan.id,
               id_tahap_aturan_tugas_akhir: item.aturan.tahap.get(kunciNama(item.tahap)) as string,
               ...jejak,
            })),
         });
         await tx.dosen_pembimbing_ta.createMany({
            data: lengkap.flatMap(({ id, pembimbing }) =>
               pembimbing.map(({ ke, nip, nama }) => ({ id_tugas_akhir: id, pembimbing_ke: ke, nip, nama, ...jejak })),
            ),
            skipDuplicates: true,
         });

         // ID jadwal dibuat database. Tiap putaran memuat paling banyak satu sidang per TA, sehingga pengujinya bisa dipasangkan lewat ID TA.
         for (let putaran = 0; sidang.some((item) => item.putaran === putaran); putaran++) {
            const ini = sidang.filter((item) => item.putaran === putaran);
            const jadwal = await tx.jadwal_ujian_ta.createManyAndReturn({
               data: ini.map((item) => ({
                  id_tugas_akhir: item.id_tugas_akhir,
                  tanggal_ujian: item.tanggal,
                  id_tahap_aturan_tugas_akhir: item.id_tahap,
                  jenis_ruangan: item.daring ? ("DARING" as const) : ("LURING" as const),
                  id_ruang_kuliah: item.id_ruang_kuliah,
                  mengulang: pilihan(item.mengulang),
                  url_ujian: item.url,
                  waktu_mulai: slot.get(item.jam_mulai) ?? null,
                  waktu_selesai: slot.get(item.jam_selesai) ?? null,
                  ...jejak,
               })),
               select: { id: true, id_tugas_akhir: true },
            });
            const idJadwal = new Map(jadwal.map((item) => [item.id_tugas_akhir, item.id]));
            await tx.dosen_penguji_ta.createMany({
               data: ini.flatMap(({ id_tugas_akhir, penguji }) =>
                  penguji.map(({ ke, nip, nama }) => ({
                     id_tugas_akhir,
                     id_jadwal_ujian_ta: idJadwal.get(id_tugas_akhir) as number,
                     penguji_ke: ke,
                     nip,
                     nama,
                     ...jejak,
                  })),
               ),
               skipDuplicates: true,
            });
         }
      },
      { timeout: BATAS_TRANSAKSI_MS },
   );

   return lengkap.length + sidang.length;
};
