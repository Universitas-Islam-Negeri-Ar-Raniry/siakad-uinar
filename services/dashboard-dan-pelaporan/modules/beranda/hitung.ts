type Angka = number | { toString: () => string };
type Tanggal = Date | string | null;

/** Urutan tampil peringkat (`akreditasi.nama`), tertinggi lebih dulu. Nama di luar daftar tampil paling akhir. */
const URUTAN_PERINGKAT = ["Unggul", "A", "Baik Sekali", "B", "Baik", "C", "Minimum", "Tidak Terakreditasi/Kadaluwarsa"];
const URUTAN_JENJANG = ["D3", "D4", "S1", "Prof", "S2", "S3"];

const urutMenurut = (daftar: string[]) => (a: string, b: string) => {
   const posisi = (nama: string) => (daftar.includes(nama) ? daftar.indexOf(nama) : daftar.length);
   return posisi(a) - posisi(b) || a.localeCompare(b);
};

/** Plugin prisma mengubah Date menjadi string ISO saat berjalan, sedangkan tipenya tetap Date. */
const keTanggal = (nilai: Tanggal): string | null => (nilai ? new Date(nilai).toISOString().slice(0, 10) : null);

const bulatkan = (nilai: number) => Math.round(nilai * 100) / 100;

const rerata = (nilai: number[]): number | null =>
   nilai.length > 0 ? bulatkan(nilai.reduce((total, item) => total + item, 0) / nilai.length) : null;

export const hariIniWib = (kini = new Date()): string => new Date(kini.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);

export const rasio = (pembilang: number, penyebut: number): number | null => (penyebut > 0 ? bulatkan(pembilang / penyebut) : null);

export type StatusPeriode = "belum_mulai" | "berjalan" | "selesai";

export function statusPeriode(
   periode: { status: string; tanggal_awal_kuliah: Tanggal; tanggal_akhir_kuliah: Tanggal },
   hariIni: string,
): StatusPeriode {
   const awal = keTanggal(periode.tanggal_awal_kuliah);
   const akhir = keTanggal(periode.tanggal_akhir_kuliah);

   if (awal && hariIni < awal) return "belum_mulai";
   if (akhir) return hariIni <= akhir ? "berjalan" : "selesai";
   return periode.status === "AKTIF" ? "berjalan" : "selesai";
}

type ProdiAkreditasi = {
   nama: string;
   tingkat_pend: { jenjang: string };
   akreditasi_program_studi: { tanggal_berakhir_akreditasi: Tanggal; akreditasi: { nama: string | null } | null } | null;
};

export function ringkasAkreditasi(daftar: ProdiAkreditasi[], hariIni: string) {
   const setahunLagi = `${Number(hariIni.slice(0, 4)) + 1}${hariIni.slice(4)}`;
   const jumlahPeringkat = new Map<string, number>();
   const berakhir: { nama: string; tanggal: string }[] = [];
   const segeraBerakhir: { nama: string; tanggal: string }[] = [];
   let belumDiisi = 0;

   for (const prodi of daftar) {
      const peringkat = prodi.akreditasi_program_studi?.akreditasi?.nama;
      const tanggal = keTanggal(prodi.akreditasi_program_studi?.tanggal_berakhir_akreditasi ?? null);
      const nama = `${prodi.tingkat_pend.jenjang} ${prodi.nama}`;

      if (peringkat) jumlahPeringkat.set(peringkat, (jumlahPeringkat.get(peringkat) ?? 0) + 1);
      else belumDiisi += 1;

      if (tanggal && tanggal < hariIni) berakhir.push({ nama, tanggal });
      else if (tanggal && tanggal <= setahunLagi) segeraBerakhir.push({ nama, tanggal });
   }

   const menurutTanggal = (a: { tanggal: string }, b: { tanggal: string }) => a.tanggal.localeCompare(b.tanggal);
   const urutan = urutMenurut(URUTAN_PERINGKAT);

   return {
      total: daftar.length,
      per_peringkat: [...jumlahPeringkat]
         .map(([peringkat, jumlah]) => ({ peringkat, jumlah }))
         .sort((a, b) => urutan(a.peringkat, b.peringkat)),
      belum_diisi: belumDiisi,
      berakhir: berakhir.sort(menurutTanggal),
      segera_berakhir: segeraBerakhir.sort(menurutTanggal),
   };
}

const urutanSemester = (idPeriode: number) => Math.floor(idPeriode / 10) * 2 + (idPeriode % 10);

/** Rumus yang sama dengan view `v_statistik_ktw`: semester masuk dan semester keluar ikut dihitung. */
export const masaStudiSemester = (periodeMasuk: number, periodeKeluar: number): number =>
   urutanSemester(periodeKeluar) - urutanSemester(periodeMasuk) + 1;

type Lulusan = {
   ipk: Angka | null;
   riwayat_pendidikan: {
      id_periode_masuk: Angka;
      program_studi: { tingkat_pend: { jenjang: string; masa_studi: Angka } };
   };
};

/** Dirinci per jenjang karena batas masa studi berbeda jauh (Prof 2 semester, S1 8 semester); rerata gabungan menyesatkan. */
export function ringkasLulusan(daftar: Lulusan[], periodeKeluar: number) {
   const kelompok = new Map<string, { batas: number; jumlah: number; ipk: number[]; masaStudi: number[] }>();

   for (const { ipk, riwayat_pendidikan: riwayat } of daftar) {
      const { jenjang, masa_studi } = riwayat.program_studi.tingkat_pend;
      const isi = kelompok.get(jenjang) ?? { batas: Number(masa_studi), jumlah: 0, ipk: [], masaStudi: [] };
      const masaStudi = masaStudiSemester(Number(riwayat.id_periode_masuk), periodeKeluar);

      isi.jumlah += 1;
      if (Number(ipk) > 0) isi.ipk.push(Number(ipk));
      if (masaStudi >= 1) isi.masaStudi.push(masaStudi);
      kelompok.set(jenjang, isi);
   }

   const urutan = urutMenurut(URUTAN_JENJANG);

   return {
      jumlah: daftar.length,
      per_jenjang: [...kelompok]
         .map(([jenjang, isi]) => ({
            jenjang,
            jumlah: isi.jumlah,
            rerata_ipk: rerata(isi.ipk),
            rerata_masa_studi: rerata(isi.masaStudi),
            batas_masa_studi: isi.batas,
            tepat_waktu: isi.masaStudi.filter((semester) => semester <= isi.batas).length,
            terhitung: isi.masaStudi.length,
         }))
         .sort((a, b) => urutan(a.jenjang, b.jenjang)),
   };
}
