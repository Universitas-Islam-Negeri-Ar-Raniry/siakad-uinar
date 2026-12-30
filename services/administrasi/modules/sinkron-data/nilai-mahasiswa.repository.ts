import type { PrismaClient } from "../../../../generated/prisma/client";
import type { NilaiTersimpan, PerubahanNilai } from "./nilai-mahasiswa";

const BATAS_TRANSAKSI_MS = 60_000;

/** Periode yang KRS-nya sudah ada, dimulai dari yang terbaru. */
export const getPeriodeBerkrsRepository = async (prisma: PrismaClient) => {
   const periode = await prisma.periode.findMany({
      where: { krs: { some: { krs_detail: { some: {} } } } },
      select: { id_periode: true },
      orderBy: { id_periode: "desc" },
   });

   return periode.map((item) => Number(item.id_periode));
};

export const getNimBerkrsRepository = async (prisma: PrismaClient, id_periode: number) => {
   const krs = await prisma.krs.findMany({
      where: { id_periode, krs_detail: { some: {} } },
      select: { riwayat_pendidikan: { select: { nim: true } } },
   });

   return krs.map((item) => item.riwayat_pendidikan.nim);
};

const angka = (nilai: unknown) => (nilai === null ? null : Number(nilai));

export const getNilaiTersimpanRepository = async (prisma: PrismaClient, id_periode: number, nim: string[]): Promise<NilaiTersimpan[]> => {
   const krs = await prisma.krs.findMany({
      where: { id_periode, riwayat_pendidikan: { nim: { in: nim } } },
      select: {
         riwayat_pendidikan: { select: { nim: true } },
         krs_detail: {
            select: {
               id: true,
               nilai_detail: true,
               nilai_angka: true,
               nilai_huruf: true,
               nilai_indeks: true,
               nilai_bobot: true,
               is_lulus: true,
               transkrip: true,
               is_nilai_pemutihan: true,
               kelas_kuliah: { select: { id_sevima: true } },
            },
         },
      },
   });

   return krs.flatMap(({ riwayat_pendidikan, krs_detail }) =>
      krs_detail.map(({ kelas_kuliah, nilai_detail, is_nilai_pemutihan, ...item }) => ({
         ...item,
         nim: riwayat_pendidikan.nim,
         id_sevima: kelas_kuliah.id_sevima ?? "",
         nilai_angka: angka(item.nilai_angka),
         nilai_indeks: angka(item.nilai_indeks),
         nilai_bobot: angka(item.nilai_bobot),
         // Rincian nilai hanya terisi bila dosen menginput nilainya di SIAKAD.
         terkunci: nilai_detail !== null || is_nilai_pemutihan === "IYA",
      })),
   );
};

export const simpanNilaiRepository = async (prisma: PrismaClient, perubahan: PerubahanNilai[], username: string | null) => {
   if (perubahan.length === 0) return 0;

   // Baris yang nilainya persis sama digabung dalam satu perintah.
   const kelompok = new Map<string, { id: string[]; nilai: PerubahanNilai["nilai"] }>();
   for (const { id, nilai } of perubahan) {
      const kunci = JSON.stringify(nilai);
      const ada = kelompok.get(kunci);
      if (ada) ada.id.push(id);
      else kelompok.set(kunci, { id: [id], nilai });
   }

   const update_at = new Date();
   return await prisma.$transaction(
      async (tx) => {
         let jumlah = 0;
         for (const { id, nilai } of kelompok.values()) {
            const { count } = await tx.krs_detail.updateMany({
               where: { id: { in: id } },
               data: { ...nilai, update_at, user_modified: username },
            });
            jumlah += count;
         }
         return jumlah;
      },
      { timeout: BATAS_TRANSAKSI_MS },
   );
};
