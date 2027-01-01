import type { Prisma } from "../../generated/prisma/client";

export type Tahap = { id: string; id_aturan_tugas_akhir: string; id_tahap_tugas_akhir: string };

/** id_aturan: aturan yang melekat pada tugas akhir; id_tahap: tahap yang dipakai datanya. */
type Baris = { id_aturan: string; id_tahap: string; kelompok: string; jumlah: number };

/** adaPadanan: aturan tugas akhirnya punya tahap yang sama, sehingga datanya bisa dipindahkan ke tahap itu. */
export const hitungKesejalanan = (data: Baris[], daftarTahap: Tahap[]) => {
   const petaTahap = new Map(daftarTahap.map((t) => [t.id, t]));
   const milikAturan = new Set(daftarTahap.map((t) => `${t.id_aturan_tugas_akhir}|${t.id_tahap_tugas_akhir}`));
   const hasil = { total: 0, tidakSejalan: 0, adaPadanan: 0, tanpaPadanan: 0, perKelompok: {} as Record<string, number> };

   for (const { id_aturan, id_tahap, kelompok, jumlah } of data) {
      const tahap = petaTahap.get(id_tahap);
      if (!tahap) throw new Error(`Tahap ${id_tahap} tidak ditemukan di tahap_aturan_tugas_akhir.`);

      hasil.total += jumlah;
      if (tahap.id_aturan_tugas_akhir === id_aturan) continue;

      hasil.tidakSejalan += jumlah;
      hasil[milikAturan.has(`${id_aturan}|${tahap.id_tahap_tugas_akhir}`) ? "adaPadanan" : "tanpaPadanan"] += jumlah;
      hasil.perKelompok[kelompok] = (hasil.perKelompok[kelompok] ?? 0) + jumlah;
   }

   return hasil;
};

const kelompokJadwal = (tanggal: Date | null, hariIni: Date) => {
   if (!tanggal) return "tanpa tanggal";
   return tanggal < hariIni ? "sudah lewat" : "hari ini atau akan datang";
};

/** Kolom antartabel tidak bisa dibandingkan di Prisma Query API, jadi perbandingannya dilakukan di hitungKesejalanan. */
export const periksaTahapTugasAkhir = async (prisma: Prisma.TransactionClient, hariIni: Date) => {
   const tahap = await prisma.tahap_aturan_tugas_akhir.findMany({
      select: { id: true, id_aturan_tugas_akhir: true, id_tahap_tugas_akhir: true },
   });
   const tugasAkhir = await prisma.tugas_akhir.groupBy({
      by: ["id_aturan_tugas_akhir", "id_tahap_aturan_tugas_akhir", "status"],
      _count: { _all: true },
   });
   const jadwal = await prisma.jadwal_ujian_ta.findMany({
      select: {
         id_tahap_aturan_tugas_akhir: true,
         tanggal_ujian: true,
         tugas_akhir: { select: { id_aturan_tugas_akhir: true } },
      },
   });
   const lampiran = await prisma.lampiran_syarat_ujian_ta.findMany({
      select: {
         is_valid: true,
         syarat_tugas_akhir: { select: { id_tahap_aturan_tugas_akhir: true } },
         tugas_akhir: { select: { id_aturan_tugas_akhir: true } },
      },
   });

   return {
      "Tugas akhir": hitungKesejalanan(
         tugasAkhir.map((t) => ({
            id_aturan: t.id_aturan_tugas_akhir,
            id_tahap: t.id_tahap_aturan_tugas_akhir,
            kelompok: t.status,
            jumlah: t._count._all,
         })),
         tahap,
      ),
      "Jadwal ujian": hitungKesejalanan(
         jadwal.map((j) => ({
            id_aturan: j.tugas_akhir.id_aturan_tugas_akhir,
            id_tahap: j.id_tahap_aturan_tugas_akhir,
            kelompok: kelompokJadwal(j.tanggal_ujian, hariIni),
            jumlah: 1,
         })),
         tahap,
      ),
      "Lampiran syarat": hitungKesejalanan(
         lampiran.map((l) => ({
            id_aturan: l.tugas_akhir.id_aturan_tugas_akhir,
            id_tahap: l.syarat_tugas_akhir.id_tahap_aturan_tugas_akhir,
            kelompok: l.is_valid === "IYA" ? "sudah valid" : "belum valid",
            jumlah: 1,
         })),
         tahap,
      ),
   };
};
