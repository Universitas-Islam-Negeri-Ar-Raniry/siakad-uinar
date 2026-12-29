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
   id: string;
   nama: string;
   tingkat_pend: { jenjang: string };
   akreditasi_program_studi: { tanggal_berakhir_akreditasi: Tanggal; akreditasi: { nama: string | null } | null } | null;
};

type KondisiAkreditasi = "kedaluwarsa" | "segera_berakhir" | "belum_diisi" | "berlaku";

const TIDAK_TERAKREDITASI = "Tidak Terakreditasi/Kadaluwarsa";
const URUTAN_KONDISI: KondisiAkreditasi[] = ["kedaluwarsa", "segera_berakhir", "belum_diisi", "berlaku"];

/** Setiap prodi masuk tepat satu kelompok: kedaluwarsa, belum diisi, atau peringkat yang masih berlaku. */
export function ringkasAkreditasi(daftar: ProdiAkreditasi[], hariIni: string) {
   const setahunLagi = `${Number(hariIni.slice(0, 4)) + 1}${hariIni.slice(4)}`;
   const jumlahPeringkat = new Map<string, number>();
   const berakhir: { nama: string; tanggal: string }[] = [];
   const segeraBerakhir: { nama: string; tanggal: string }[] = [];
   const perProdi: { id: string; nama: string; peringkat: string | null; tanggal: string | null; kondisi: KondisiAkreditasi }[] = [];
   let kedaluwarsa = 0;
   let belumDiisi = 0;

   for (const prodi of daftar) {
      const peringkat = prodi.akreditasi_program_studi?.akreditasi?.nama ?? null;
      const tanggal = keTanggal(prodi.akreditasi_program_studi?.tanggal_berakhir_akreditasi ?? null);
      const nama = `${prodi.tingkat_pend.jenjang} ${prodi.nama}`;
      const lewat = tanggal !== null && tanggal < hariIni;
      const tidakBerlaku = lewat || peringkat === TIDAK_TERAKREDITASI;
      const segera = !tidakBerlaku && tanggal !== null && tanggal <= setahunLagi;

      if (tidakBerlaku) kedaluwarsa += 1;
      else if (peringkat) jumlahPeringkat.set(peringkat, (jumlahPeringkat.get(peringkat) ?? 0) + 1);
      else belumDiisi += 1;

      if (lewat) berakhir.push({ nama, tanggal });
      if (segera) segeraBerakhir.push({ nama, tanggal });

      const kondisi = tidakBerlaku ? "kedaluwarsa" : segera ? "segera_berakhir" : peringkat ? "berlaku" : "belum_diisi";
      perProdi.push({ id: prodi.id, nama, peringkat, tanggal, kondisi });
   }

   const menurutTanggal = (a: { tanggal: string }, b: { tanggal: string }) => a.tanggal.localeCompare(b.tanggal);
   const urutan = urutMenurut(URUTAN_PERINGKAT);

   return {
      total: daftar.length,
      per_peringkat: [...jumlahPeringkat]
         .map(([peringkat, jumlah]) => ({ peringkat, jumlah }))
         .sort((a, b) => urutan(a.peringkat, b.peringkat)),
      kedaluwarsa,
      belum_diisi: belumDiisi,
      berakhir: berakhir.sort(menurutTanggal),
      segera_berakhir: segeraBerakhir.sort(menurutTanggal),
      per_prodi: perProdi.sort(
         (a, b) =>
            URUTAN_KONDISI.indexOf(a.kondisi) - URUTAN_KONDISI.indexOf(b.kondisi) ||
            (a.tanggal ?? "9999").localeCompare(b.tanggal ?? "9999") ||
            a.nama.localeCompare(b.nama),
      ),
   };
}

const urutanSemester = (idPeriode: number) => Math.floor(idPeriode / 10) * 2 + (idPeriode % 10);

/** Rumus yang sama dengan view `v_statistik_ktw`: semester masuk dan semester keluar ikut dihitung. */
export const masaStudiSemester = (periodeMasuk: number, periodeKeluar: number): number =>
   urutanSemester(periodeKeluar) - urutanSemester(periodeMasuk) + 1;

type Lulusan = {
   ipk: Angka | null;
   id_periode_keluar: Angka;
   riwayat_pendidikan: {
      id_periode_masuk: Angka;
      program_studi: { tingkat_pend: { jenjang: string; masa_studi: Angka } };
   };
};

/** Dirinci per jenjang karena batas masa studi berbeda jauh (Prof 2 semester, S1 8 semester); rerata gabungan menyesatkan. */
export function ringkasLulusan(daftar: Lulusan[]) {
   const kelompok = new Map<string, { batas: number; jumlah: number; ipk: number[]; masaStudi: number[] }>();

   for (const { ipk, id_periode_keluar, riwayat_pendidikan: riwayat } of daftar) {
      const { jenjang, masa_studi } = riwayat.program_studi.tingkat_pend;
      const isi = kelompok.get(jenjang) ?? { batas: Number(masa_studi), jumlah: 0, ipk: [], masaStudi: [] };
      const masaStudi = masaStudiSemester(Number(riwayat.id_periode_masuk), Number(id_periode_keluar));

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
            terhitung_ipk: isi.ipk.length,
            rerata_masa_studi: rerata(isi.masaStudi),
            batas_masa_studi: isi.batas,
            tepat_waktu: isi.masaStudi.filter((semester) => semester <= isi.batas).length,
            terhitung: isi.masaStudi.length,
         }))
         .sort((a, b) => urutan(a.jenjang, b.jenjang)),
   };
}

type JenjangProdi = { tingkat_pend: { jenjang: string; keterangan: string | null } };

const tahunPeriode = (idPeriode: Angka) => Math.floor(Number(idPeriode) / 10);

/** Rerata satu tahun akademik (semua semesternya) dan tahun sebelumnya, untuk setiap jenjang yang punya prodi. */
export function ringkasLulusanTahunan(daftar: Lulusan[], daftarProdi: JenjangProdi[], idPeriode: number) {
   const tahun = tahunPeriode(idPeriode);
   const perJenjang = (dicari: number) =>
      new Map(
         ringkasLulusan(daftar.filter((item) => tahunPeriode(item.id_periode_keluar) === dicari)).per_jenjang.map((item) => [
            item.jenjang,
            item,
         ]),
      );
   const [tahunIni, tahunLalu] = [perJenjang(tahun), perJenjang(tahun - 1)];
   const namaJenjang = new Map(daftarProdi.map(({ tingkat_pend: { jenjang, keterangan } }) => [jenjang, keterangan ?? jenjang]));

   return {
      tahun: `${tahun}/${tahun + 1}`,
      jenjang: [...namaJenjang.keys()].sort(urutMenurut(URUTAN_JENJANG)).map((jenjang) => ({
         jenjang,
         nama: namaJenjang.get(jenjang) ?? jenjang,
         tahun_ini: tahunIni.get(jenjang) ?? null,
         tahun_lalu: tahunLalu.get(jenjang) ?? null,
      })),
   };
}

type BarisKehadiran = {
   id: string | null;
   nama: string | null;
   jenjang: string | null;
   hadir: number;
   tercatat: number;
   pertemuan: number;
};

/** Rerata tertimbang: setiap catatan presensi berbobot sama. Prodi diurutkan dari kehadiran terendah. */
export function ringkasKehadiran(baris: BarisKehadiran[]) {
   const total = baris.find(({ id }) => id === null);

   return {
      pertemuan: total?.pertemuan ?? 0,
      hadir: total?.hadir ?? 0,
      tercatat: total?.tercatat ?? 0,
      per_prodi: baris
         .flatMap(({ id, nama, jenjang, hadir, tercatat }) => (id === null ? [] : [{ id, nama: `${jenjang} ${nama}`, hadir, tercatat }]))
         .sort((a, b) => a.hadir / a.tercatat - b.hadir / b.tercatat || a.nama.localeCompare(b.nama)),
   };
}

type SesiKelas = { id_kelas_kuliah: string; status_jadwal: string | null; _count: { _all: number } };
type KelasProdi = { id: string; program_studi: { id: string; nama: string; tingkat_pend: { jenjang: string } } };

/** Sesi DIMULAI/SELESAI dibanding seluruh sesi. Prodi diurutkan dari realisasi terendah. */
export function ringkasPembelajaran(jumlah: SesiKelas[], kelas: KelasProdi[]) {
   const prodiKelas = new Map(kelas.map(({ id, program_studi }) => [id, program_studi]));
   const perProdi = new Map<string, { id: string; nama: string; terlaksana: number; sesi: number }>();

   for (const { id_kelas_kuliah, status_jadwal, _count } of jumlah) {
      const prodi = prodiKelas.get(id_kelas_kuliah);
      if (!prodi) continue;

      const isi = perProdi.get(prodi.id) ?? { id: prodi.id, nama: `${prodi.tingkat_pend.jenjang} ${prodi.nama}`, terlaksana: 0, sesi: 0 };
      isi.sesi += _count._all;
      if (status_jadwal === "DIMULAI" || status_jadwal === "SELESAI") isi.terlaksana += _count._all;
      perProdi.set(prodi.id, isi);
   }

   const daftar = [...perProdi.values()];

   return {
      terlaksana: daftar.reduce((total, prodi) => total + prodi.terlaksana, 0),
      sesi: daftar.reduce((total, prodi) => total + prodi.sesi, 0),
      per_prodi: daftar.sort((a, b) => a.terlaksana / a.sesi - b.terlaksana / b.sesi || a.nama.localeCompare(b.nama)),
   };
}

type ProdiJenjang = { id: string; nama: string; tingkat_pend: { jenjang: string } };
type JumlahStatus = { id_status: string; prodi: { id_prodi: string; _count: { _all: number } }[] };

/** Prodi tanpa mahasiswa pada periode itu tidak dicantumkan. Diurutkan dari mahasiswa terbanyak. */
export function ringkasMahasiswaPerProdi(daftarProdi: ProdiJenjang[], jumlah: JumlahStatus[]) {
   const perProdi = new Map(
      daftarProdi.map(({ id, nama, tingkat_pend }) => [
         id,
         { id, nama: `${tingkat_pend.jenjang} ${nama}`, total: 0, status: {} as Record<string, number> },
      ]),
   );

   for (const { id_status, prodi } of jumlah) {
      for (const { id_prodi, _count } of prodi) {
         const isi = perProdi.get(id_prodi);
         if (!isi) continue;
         isi.status[id_status] = _count._all;
         isi.total += _count._all;
      }
   }

   return [...perProdi.values()].filter(({ total }) => total > 0).sort((a, b) => b.total - a.total || a.nama.localeCompare(b.nama));
}

type PeminatProdi = { id_program_studi: string; _count: { _all: number } };

/** Prodi tanpa peminat tidak dicantumkan. Diurutkan dari peminat terbanyak. */
export function urutkanPeminatProdi(pilihanPertama: PeminatProdi[], daftarProdi: ProdiJenjang[]) {
   const jumlahProdi = new Map(pilihanPertama.map(({ id_program_studi, _count }) => [id_program_studi, _count._all]));

   return daftarProdi
      .map(({ id, nama, tingkat_pend }) => ({ id, nama: `${tingkat_pend.jenjang} – ${nama}`, jumlah: jumlahProdi.get(id) ?? 0 }))
      .filter(({ jumlah }) => jumlah > 0)
      .sort((a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama));
}
