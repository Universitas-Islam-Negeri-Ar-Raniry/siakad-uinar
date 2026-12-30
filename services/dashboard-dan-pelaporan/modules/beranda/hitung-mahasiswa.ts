import { masaStudiSemester } from "./hitung";

type Angka = number | { toString: () => string };
type Prodi = { id: string; nama: string; nama_singkat: string; tingkat_pend: { jenjang: string; max_studi: Angka } };

type DataPeriode = {
   akm: {
      id_status_mahasiswa: string;
      ips: Angka | null;
      ipk: Angka | null;
      riwayat_pendidikan: { id_prodi: string; id_periode_masuk: Angka };
   }[];
   tanpaStatus: { id_prodi: string; id_periode_masuk: Angka; _count: { _all: number } }[];
   lulus: { id_prodi: string; _count: { _all: number } }[];
};

const ID_STATUS_AKTIF = "A";

export const namaProdi = ({ nama, tingkat_pend }: { nama: string; tingkat_pend: { jenjang: string } }) => `${tingkat_pend.jenjang} ${nama}`;

/** `nama_singkat` sebagian prodi sudah diawali jenjangnya, misalnya S2PAI. */
export const kodeProdi = ({ nama_singkat, tingkat_pend: { jenjang } }: { nama_singkat: string; tingkat_pend: { jenjang: string } }) =>
   `${jenjang} - ${nama_singkat.startsWith(jenjang) ? nama_singkat.slice(jenjang.length) : nama_singkat}`;

/** Semester pendek (kode berakhiran 3) dianggap bagian dari semester genap sebelumnya. */
const semesterReguler = (idPeriode: number) => Math.floor(idPeriode / 10) * 10 + Math.min(idPeriode % 10, 2);

/** Semester reguler sebelumnya: 20261 menjadi 20252, 20253 menjadi 20252. */
export const periodeSebelumnya = (idPeriode: number) => (idPeriode % 10 === 1 ? idPeriode - 9 : idPeriode - 1);

export const semesterMahasiswa = (periodeMasuk: number, idPeriode: number) =>
   masaStudiSemester(semesterReguler(periodeMasuk), semesterReguler(idPeriode));

/** `toFixed` membuang sisa galat pecahan, supaya 3,175 dibulatkan menjadi 3,18. */
const rerata = (total: number, jumlah: number) => (jumlah > 0 ? Math.round(Number(((total / jumlah) * 100).toFixed(6))) / 100 : null);

/** Prodi tanpa mahasiswa dan tanpa lulusan pada periode itu tidak dicantumkan. Diurutkan dari jumlah terbanyak. */
export function ringkasMahasiswa(daftarProdi: Prodi[], { akm, tanpaStatus, lulus }: DataPeriode, idPeriode: number) {
   const perProdi = new Map(
      daftarProdi.map((prodi) => [
         prodi.id,
         {
            nama: namaProdi(prodi),
            batas: Number(prodi.tingkat_pend.max_studi),
            status: {} as Record<string, number>,
            memilikiAkm: 0,
            ips: 0,
            ipk: 0,
            tanpaStatus: 0,
            lulus: 0,
            melebihi: 0,
         },
      ]),
   );

   for (const { id_status_mahasiswa: status, ips, ipk, riwayat_pendidikan: riwayat } of akm) {
      const isi = perProdi.get(riwayat.id_prodi);
      if (!isi) continue;
      isi.status[status] = (isi.status[status] ?? 0) + 1;
      isi.memilikiAkm += 1;
      isi.ips += Number(ips ?? 0);
      isi.ipk += Number(ipk ?? 0);
      if (semesterMahasiswa(Number(riwayat.id_periode_masuk), idPeriode) > isi.batas) isi.melebihi += 1;
   }
   for (const { id_prodi, id_periode_masuk, _count } of tanpaStatus) {
      const isi = perProdi.get(id_prodi);
      if (!isi) continue;
      isi.tanpaStatus += _count._all;
      if (semesterMahasiswa(Number(id_periode_masuk), idPeriode) > isi.batas) isi.melebihi += _count._all;
   }
   for (const { id_prodi, _count } of lulus) {
      const isi = perProdi.get(id_prodi);
      if (isi) isi.lulus = _count._all;
   }

   const daftar = [...perProdi].filter(([, isi]) => isi.memilikiAkm + isi.tanpaStatus + isi.lulus > 0);
   const jumlahkan = (ambil: (isi: (typeof daftar)[number][1]) => number) => daftar.reduce((total, [, isi]) => total + ambil(isi), 0);
   const memilikiAkm = jumlahkan((isi) => isi.memilikiAkm);

   return {
      ips: rerata(
         jumlahkan((isi) => isi.ips),
         memilikiAkm,
      ),
      ipk: rerata(
         jumlahkan((isi) => isi.ipk),
         memilikiAkm,
      ),
      melebihi_batas: jumlahkan((isi) => isi.melebihi),
      per_prodi: daftar
         .map(([id, isi]) => ({
            id,
            nama: isi.nama,
            jumlah: (isi.status[ID_STATUS_AKTIF] ?? 0) + isi.tanpaStatus,
            status: isi.status,
            tanpa_status: isi.tanpaStatus,
            lulus: isi.lulus,
            ips: rerata(isi.ips, isi.memilikiAkm),
            ipk: rerata(isi.ipk, isi.memilikiAkm),
            melebihi_batas: isi.melebihi,
         }))
         .sort((a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama)),
   };
}

/** Menghitung baris per prodi, dirinci menurut `kunci`. Prodi tanpa baris tidak dicantumkan. */
function hitungPerProdi<T extends { riwayat_pendidikan: { id_prodi: string } }>(
   daftarProdi: Prodi[],
   baris: T[],
   kunci: (item: T) => string | number,
) {
   const kelompok = Map.groupBy(baris, (item) => item.riwayat_pendidikan.id_prodi);

   return daftarProdi
      .flatMap((prodi) => {
         const isi = kelompok.get(prodi.id);
         if (!isi) return [];
         const jumlah: Record<string, number> = {};
         for (const item of isi) jumlah[kunci(item)] = (jumlah[kunci(item)] ?? 0) + 1;
         return [{ prodi, isi, jumlah }];
      })
      .sort((a, b) => b.isi.length - a.isi.length || namaProdi(a.prodi).localeCompare(namaProdi(b.prodi)));
}

type Keluar = { id_jenis_keluar: string; riwayat_pendidikan: { id_prodi: string } };

export function ringkasMutasi(daftarProdi: Prodi[], jenisKeluar: { id: string; nama: string | null }[], keluar: Keluar[]) {
   return {
      jenis: jenisKeluar
         .map(({ id, nama }) => ({ id, nama: nama ?? id, jumlah: keluar.filter((item) => item.id_jenis_keluar === id).length }))
         .filter(({ jumlah }) => jumlah > 0),
      per_prodi: hitungPerProdi(daftarProdi, keluar, (item) => item.id_jenis_keluar).map(({ prodi, isi, jumlah }) => ({
         id: prodi.id,
         nama: namaProdi(prodi),
         kode: kodeProdi(prodi),
         total: isi.length,
         jumlah,
      })),
   };
}

type Prestasi = { id_riwayat_pendidikan: string; id_tingkat_prestasi: number; riwayat_pendidikan: { id_prodi: string } };

export const ringkasPrestasi = (daftarProdi: Prodi[], prestasi: Prestasi[]) =>
   hitungPerProdi(daftarProdi, prestasi, (item) => item.id_tingkat_prestasi).map(({ prodi, isi, jumlah }) => ({
      id: prodi.id,
      nama: namaProdi(prodi),
      mahasiswa: new Set(isi.map((item) => item.id_riwayat_pendidikan)).size,
      total: isi.length,
      tingkat: jumlah,
   }));
