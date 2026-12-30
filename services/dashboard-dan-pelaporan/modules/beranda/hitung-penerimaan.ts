import { namaProdi } from "./hitung-mahasiswa";

type Angka = number | { toString: () => string };
type Hitungan = { _count: { _all: number } };
type Prodi = { id: string; nama: string; tingkat_pend: { jenjang: string } };
type Baris = { id: string; nama: string; jumlah: number };

/** Urutan tetap supaya warna jenjang tidak berganti saat filter berubah. */
const NAMA_JENJANG: Record<string, string> = {
   S1: "Strata 1",
   S2: "Strata 2",
   D4: "Diploma 4",
   S3: "Strata 3",
   D3: "Diploma 3",
   Prof: "Profesi",
};
const URUTAN_JENJANG = Object.keys(NAMA_JENJANG);

const terbanyak = (a: Baris, b: Baris) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama);

/** Menjumlahkan baris dengan id yang sama. Diurutkan dari jumlah terbanyak. */
function gabungkan(baris: Baris[]): Baris[] {
   const hasil = new Map<string, Baris>();
   for (const { id, nama, jumlah } of baris) hasil.set(id, { id, nama, jumlah: (hasil.get(id)?.jumlah ?? 0) + jumlah });
   return [...hasil.values()].sort(terbanyak);
}

export function ringkasKuota(
   daftarProdi: Prodi[],
   kuota: { id: string; id_program_studi: string; kuota: Angka | null }[],
   daftarUlang: ({ id_program_studi_pendaftaran: string } & Hitungan)[],
) {
   const lunas = new Map(daftarUlang.map((item) => [item.id_program_studi_pendaftaran, item._count._all]));
   const perProdi = Map.groupBy(kuota, (item) => item.id_program_studi);

   return daftarProdi
      .flatMap((prodi) => {
         const baris = perProdi.get(prodi.id);
         if (!baris) return [];
         const terisi = baris.flatMap((item) => (item.kuota === null ? [] : Number(item.kuota)));
         return {
            id: prodi.id,
            nama: namaProdi(prodi),
            /** Jumlah kuota di semua jalur; null bila belum diatur di jalur mana pun. */
            kuota: terisi.length > 0 ? terisi.reduce((total, nilai) => total + nilai, 0) : null,
            daftar_ulang: baris.reduce((total, item) => total + (lunas.get(item.id) ?? 0), 0),
         };
      })
      .sort((a, b) => b.daftar_ulang - a.daftar_ulang || a.nama.localeCompare(b.nama));
}

type PeriodePendaftaran = {
   id: string;
   jalur_pendaftaran: { id: number; nama: string };
   sistem_kuliah: { id: string; nama: string };
};

/** Jalur yang dibuka tetap tampil walau belum ada peminatnya; sistem kuliah hanya yang ada peminatnya. */
export function ringkasPeriodePendaftaran(periode: PeriodePendaftaran[], calon: ({ id_periode_pendaftaran: string } & Hitungan)[]) {
   const jumlah = new Map(calon.map((item) => [item.id_periode_pendaftaran, item._count._all]));
   const susun = (ambil: (item: PeriodePendaftaran) => { id: number | string; nama: string }) =>
      gabungkan(periode.map((item) => ({ id: String(ambil(item).id), nama: ambil(item).nama, jumlah: jumlah.get(item.id) ?? 0 })));

   return {
      jalur: susun((item) => item.jalur_pendaftaran),
      sistem_kuliah: susun((item) => item.sistem_kuliah).filter((item) => item.jumlah > 0),
   };
}

export function ringkasProdi(daftarProdi: Prodi[], pilihan: ({ id_program_studi: string } & Hitungan)[]) {
   const prodi = new Map(daftarProdi.map((item) => [item.id, item]));
   return gabungkan(
      pilihan.flatMap(({ id_program_studi: id, _count }) => {
         const item = prodi.get(id);
         return item ? { id, nama: namaProdi(item), jumlah: _count._all } : [];
      }),
   );
}

/** Semua jenjang yang punya prodi dalam lingkup, termasuk yang belum ada peminatnya. */
export function ringkasJenjang(daftarProdi: Prodi[], pilihanPertama: ({ id_program_studi: string } & Hitungan)[]) {
   const jumlah = new Map(pilihanPertama.map((item) => [item.id_program_studi, item._count._all]));
   const posisi = ({ id }: Baris) => (URUTAN_JENJANG.includes(id) ? URUTAN_JENJANG.indexOf(id) : URUTAN_JENJANG.length);

   return gabungkan(
      daftarProdi.map(({ id, tingkat_pend: { jenjang } }) => ({
         id: jenjang,
         nama: NAMA_JENJANG[jenjang] ? `${jenjang} – ${NAMA_JENJANG[jenjang]}` : jenjang,
         jumlah: jumlah.get(id) ?? 0,
      })),
   ).sort((a, b) => posisi(a) - posisi(b));
}

type Nama = { id: string; nama: string | null };
type Wilayah = Nama & { id_level_wilayah: Angka | null; wilayah: Nama | null };
type Asal = {
   perSekolah: ({ id_sekolah: string | null; id_all_pt: string | null } & Hitungan)[];
   perWilayah: ({ id_wilayah: string } & Hitungan)[];
   sekolah: Nama[];
   perguruanTinggi: Nama[];
   wilayah: Wilayah[];
};

const LEVEL_KECAMATAN = 3;
const TANPA_NAMA = "Tanpa nama";

/** Lulusan perguruan tinggi memakai nama perguruan tingginya. `tanpa_*` adalah pendaftar yang belum mengisi datanya. */
export function ringkasAsal({ perSekolah, perWilayah, sekolah, perguruanTinggi, wilayah }: Asal, pendaftar: number) {
   const institusi = new Map([...sekolah, ...perguruanTinggi].map(({ id, nama }) => [id, nama]));
   const kota = new Map(
      wilayah.map((item) => [item.id, Number(item.id_level_wilayah) === LEVEL_KECAMATAN && item.wilayah ? item.wilayah : item]),
   );
   const asalSekolah = gabungkan(
      perSekolah.flatMap(({ id_sekolah, id_all_pt, _count }) => {
         const id = id_sekolah ?? id_all_pt;
         return id ? { id, nama: institusi.get(id) ?? TANPA_NAMA, jumlah: _count._all } : [];
      }),
   );
   const sebaranWilayah = gabungkan(
      perWilayah.flatMap(({ id_wilayah, _count }) => {
         const item = kota.get(id_wilayah);
         return item ? { id: item.id, nama: item.nama ?? TANPA_NAMA, jumlah: _count._all } : [];
      }),
   );
   const sisa = (baris: Baris[]) => Math.max(0, pendaftar - baris.reduce((total, item) => total + item.jumlah, 0));

   return {
      asal_sekolah: asalSekolah,
      tanpa_sekolah: sisa(asalSekolah),
      wilayah: sebaranWilayah,
      tanpa_wilayah: sisa(sebaranWilayah),
   };
}

export const ringkasPembayaran = ({ memiliki, belumLunas }: { memiliki: number; belumLunas: number }, pendaftar: number) => ({
   lunas: memiliki - belumLunas,
   belum_lunas: belumLunas,
   tanpa_tagihan: Math.max(0, pendaftar - memiliki),
});
