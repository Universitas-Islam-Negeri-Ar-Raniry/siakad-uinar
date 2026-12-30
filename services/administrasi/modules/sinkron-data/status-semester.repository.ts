import type { PrismaClient } from "../../../../generated/prisma/client";
import type { BarisStatusSemester, ReferensiStatusSemester } from "./status-semester";

/** Tidak tersedia di Sevima; pembiayaan 1 adalah mandiri. */
export const NILAI_BAWAAN_STATUS_SEMESTER = { biaya_kuliah_smt: 0, id_pembiayaan: 1 };

export const getReferensiStatusSemesterRepository = async (prisma: PrismaClient): Promise<ReferensiStatusSemester> => {
   const [periode, status] = await Promise.all([
      prisma.periode.findMany({ select: { id_periode: true } }),
      prisma.status_mahasiswa.findMany({ select: { id: true } }),
   ]);

   return { periode: new Set(periode.map((item) => Number(item.id_periode))), status: new Set(status.map((item) => item.id)) };
};

/** Angkatan terbaru lebih dulu, karena merekalah yang paling mungkin aktif pada suatu periode. */
export const getDaftarRiwayatRepository = async (prisma: PrismaClient) => {
   const riwayat = await prisma.riwayat_pendidikan.findMany({
      select: { id: true, nim: true, id_periode_masuk: true },
      orderBy: [{ id_periode_masuk: "desc" }, { nim: "asc" }],
   });

   return riwayat.map((item) => ({ id: item.id, nim: item.nim.trim(), id_periode_masuk: Number(item.id_periode_masuk) }));
};

const kunci = (id_riwayat_pendidikan: string, id_semester: unknown) => `${id_riwayat_pendidikan}:${Number(id_semester)}`;

/** Menambah baris baru dan memperbarui baris yang nilainya berbeda; mengembalikan jumlah keduanya. */
export const simpanStatusSemesterRepository = async (prisma: PrismaClient, baris: BarisStatusSemester[], username: string | null) => {
   if (baris.length === 0) return 0;

   const tersimpan = await prisma.status_semester.findMany({
      where: {
         id_riwayat_pendidikan: { in: [...new Set(baris.map((item) => item.id_riwayat_pendidikan))] },
         id_semester: { in: [...new Set(baris.map((item) => item.id_semester))] },
      },
      select: {
         id: true,
         id_riwayat_pendidikan: true,
         id_semester: true,
         id_status_mahasiswa: true,
         semester: true,
         ips: true,
         ipk: true,
         ipk_lulus: true,
         sks_semester: true,
         total_sks: true,
         total_sks_lulus: true,
      },
   });
   const lama = new Map(tersimpan.map((item) => [kunci(item.id_riwayat_pendidikan, item.id_semester), item]));
   const waktu = new Date();
   const baru: BarisStatusSemester[] = [];
   const perubahan: { id: string; data: Omit<BarisStatusSemester, "id_riwayat_pendidikan" | "id_semester"> }[] = [];

   for (const item of baris) {
      const { id_riwayat_pendidikan, id_semester, ...data } = item;
      const ada = lama.get(kunci(id_riwayat_pendidikan, id_semester));
      if (!ada) {
         baru.push(item);
         continue;
      }

      const { id_status_mahasiswa, ...angka } = data;
      const berbeda =
         ada.id_status_mahasiswa !== id_status_mahasiswa ||
         (Object.keys(angka) as (keyof typeof angka)[]).some(
            (kolom) => angka[kolom] !== undefined && (ada[kolom] === null || Number(ada[kolom]) !== angka[kolom]),
         );
      if (berbeda) perubahan.push({ id: ada.id, data });
   }

   // Tanpa transaksi: tiap baris berdiri sendiri dan aman diulang, sedangkan perubahan bisa seratus baris sekali simpan
   // sehingga melewati batas waktu transaksi.
   let ditambah = 0;
   if (baru.length > 0) {
      const { count } = await prisma.status_semester.createMany({
         data: baru.map((item) => ({
            ...item,
            ...NILAI_BAWAAN_STATUS_SEMESTER,
            create_at: waktu,
            user_modified: username,
         })),
         skipDuplicates: true,
      });
      ditambah = count;
   }
   for (const { id, data } of perubahan) {
      await prisma.status_semester.update({
         where: { id },
         data: { ...data, update_at: waktu, user_modified: username ?? undefined },
         select: { id: true },
      });
   }

   return ditambah + perubahan.length;
};
