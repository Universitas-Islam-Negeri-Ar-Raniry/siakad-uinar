import { Prisma } from "../../../../../generated/prisma/client";

/** Nilai angka bisa berupa number: extension di prisma/prisma.ts mengubah Decimal menjadi number. */
type Angka = Prisma.Decimal | number;

export interface MatakuliahTranskrip {
   kode: string;
   nama: string;
   semester: Angka;
   sks: Angka;
   nilai_huruf: string | null;
   nilai_indeks: Angka | null;
   nilai_bobot: Angka | null;
   lulus: boolean;
   keterangan: "KRS" | "Pindahan";
}

/** Sevima mengirim nilai yang belum ada sebagai teks kosong atau "-". */
const sudahDinilai = ({ nilai_huruf }: MatakuliahTranskrip) => !["", "-"].includes((nilai_huruf ?? "").trim());

const lebihBaik = (a: MatakuliahTranskrip, b: MatakuliahTranskrip) =>
   sudahDinilai(a) === sudahDinilai(b) ? Number(a.nilai_indeks ?? 0) > Number(b.nilai_indeks ?? 0) : sudahDinilai(a);

/** Mata kuliah yang diulang cukup tampil sekali, dengan nilai terbaiknya. */
export const pilihNilaiTerbaik = (daftar: MatakuliahTranskrip[]): MatakuliahTranskrip[] => {
   const terbaik = new Map<string, MatakuliahTranskrip>();

   for (const item of daftar) {
      const kode = item.kode.trim().toUpperCase();
      const tersimpan = terbaik.get(kode);
      if (!tersimpan || lebihBaik(item, tersimpan)) terbaik.set(kode, item);
   }

   return [...terbaik.values()];
};

/**
 * IPK mengikuti IPK resmi mahasiswa aktif: nilai E ikut membagi, mata kuliah yang belum dinilai tidak.
 * Dijumlahkan dengan Prisma.Decimal agar tidak ada galat pembulatan float.
 */
export const hitungRingkasan = (matakuliah: MatakuliahTranskrip[]) => {
   const dinilai = matakuliah.filter(sudahDinilai);
   const jumlah = (daftar: MatakuliahTranskrip[], ambil: (item: MatakuliahTranskrip) => Angka) =>
      daftar.reduce((total, item) => total.plus(ambil(item)), new Prisma.Decimal(0));

   const totalSks = jumlah(dinilai, (item) => item.sks);
   const totalBobot = jumlah(dinilai, (item) => item.nilai_bobot ?? 0);
   const ipk = totalSks.isZero() ? totalSks : totalBobot.dividedBy(totalSks);

   return {
      total_sks: totalSks.toNumber(),
      sks_lulus: jumlah(
         dinilai.filter((item) => item.lulus),
         (item) => item.sks,
      ).toNumber(),
      total_bobot: totalBobot.toDecimalPlaces(2).toNumber(),
      ipk: ipk.toDecimalPlaces(2).toNumber(),
   };
};
