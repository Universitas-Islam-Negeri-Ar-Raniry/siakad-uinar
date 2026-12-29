type Prodi = { id: string; nama: string; tingkat_pend: { jenjang: string } };

type Sesi = { id_kelas_kuliah: string; tanggal: Date | string; status_jadwal: string | null; _count: { _all: number } };

type DataPerkuliahan = {
   /** Sesi aktif (terjadwal, dimulai, selesai) per kelas, tanggal, dan status. */
   sesi: Sesi[];
   kelas: { id: string; id_program_studi: string }[];
   /** Jumlah sesi aktif yang materinya sudah diisi, per kelas. */
   materi: { id_kelas_kuliah: string; _count: { _all: number } }[];
   /** `sesi` adalah jumlah sesi dimulai/selesai yang presensinya terisi. */
   presensi: { id_program_studi: string; sesi: number; hadir: number; tercatat: number }[];
};

type Indikator = { nilai: number; total: number };

type Hitungan = { kelas: Indikator; pembelajaran: Indikator; materi: Indikator; presensi_mahasiswa: Indikator; kehadiran: Indikator };

/** 16 pertemuan ditambah pekan UTS dan UAS. */
const JUMLAH_PEKAN = 18;
const MILIDETIK_HARI = 24 * 60 * 60 * 1000;

const terlaksana = ({ status_jadwal: status }: Sesi) => status === "DIMULAI" || status === "SELESAI";

const kosong = (): Hitungan => ({
   kelas: { nilai: 0, total: 0 },
   pembelajaran: { nilai: 0, total: 0 },
   materi: { nilai: 0, total: 0 },
   presensi_mahasiswa: { nilai: 0, total: 0 },
   kehadiran: { nilai: 0, total: 0 },
});

const persen = ({ nilai, total }: Indikator) => (total > 0 ? (nilai / total) * 100 : 0);

/** SIAKAD belum mencatat presensi dosen, jadi indikatornya null dan skor dirata-ratakan dari lima indikator lainnya. */
function susunIndikator(hitungan: Hitungan) {
   return { ...hitungan, presensi_dosen: null };
}

function hitungSkor(hitungan: Hitungan) {
   const nilai = Object.values(hitungan).map(persen);
   return Math.round((nilai.reduce((total, item) => total + item, 0) / nilai.length) * 100) / 100;
}

/** Prodi mengikuti kelasnya. Prodi tanpa sesi tidak dicantumkan. Diurutkan dari skor tertinggi. */
export function ringkasPerkuliahan(daftarProdi: Prodi[], { sesi, kelas, materi, presensi }: DataPerkuliahan) {
   const prodiKelas = new Map(kelas.map(({ id, id_program_studi }) => [id, id_program_studi]));
   const perProdi = new Map(daftarProdi.map(({ id }) => [id, kosong()]));
   const semua = kosong();
   const tambah = (idProdi: string | undefined, kunci: keyof Hitungan, nilai: number, total: number) => {
      const isi = idProdi && perProdi.get(idProdi);
      if (!isi) return;
      for (const { [kunci]: indikator } of [isi, semua]) {
         indikator.nilai += nilai;
         indikator.total += total;
      }
   };

   const kelasTerlaksana = new Map<string, boolean>();
   for (const item of sesi) {
      const { id_kelas_kuliah: id, _count } = item;
      const jumlah = _count._all;
      kelasTerlaksana.set(id, terlaksana(item) || (kelasTerlaksana.get(id) ?? false));
      tambah(prodiKelas.get(id), "pembelajaran", terlaksana(item) ? jumlah : 0, jumlah);
      tambah(prodiKelas.get(id), "materi", 0, jumlah);
      tambah(prodiKelas.get(id), "presensi_mahasiswa", 0, jumlah);
   }
   for (const [id, sudah] of kelasTerlaksana) tambah(prodiKelas.get(id), "kelas", sudah ? 1 : 0, 1);
   for (const { id_kelas_kuliah, _count } of materi) tambah(prodiKelas.get(id_kelas_kuliah), "materi", _count._all, 0);
   for (const { id_program_studi: id, sesi: terisi, hadir, tercatat } of presensi) {
      tambah(id, "presensi_mahasiswa", terisi, 0);
      tambah(id, "kehadiran", hadir, tercatat);
   }

   return {
      ringkasan: susunIndikator(semua),
      per_prodi: daftarProdi
         .flatMap(({ id, nama, tingkat_pend }) => {
            const isi = perProdi.get(id);
            if (!isi || isi.pembelajaran.total === 0) return [];
            return [{ id, nama: `${tingkat_pend.jenjang} ${nama}`, skor: hitungSkor(isi), ...susunIndikator(isi) }];
         })
         .sort((a, b) => b.skor - a.skor || a.nama.localeCompare(b.nama)),
   };
}

/** Senin pada pekan sesi paling awal. `periode.tanggal_awal_kuliah` tidak dipakai karena sering kosong atau tidak cocok dengan jadwal. */
function awalPekan(sesi: Sesi[]) {
   if (sesi.length === 0) return null;
   const pertama = new Date(sesi.reduce((awal, { tanggal }) => Math.min(awal, new Date(tanggal).getTime()), Infinity));
   return pertama.getTime() - ((pertama.getUTCDay() + 6) % 7) * MILIDETIK_HARI;
}

const nomorPekan = (awal: number, tanggal: Date | string) => Math.floor((new Date(tanggal).getTime() - awal) / (7 * MILIDETIK_HARI)) + 1;

/** Pekan yang sedang atau terakhir berjalan; 0 bila perkuliahan belum dimulai. */
export function pekanBerjalan(sesi: Sesi[], hariIni: string) {
   const awal = awalPekan(sesi);
   return awal === null ? 0 : Math.min(Math.max(nomorPekan(awal, hariIni), 0), JUMLAH_PEKAN);
}

/** Kelas yang sesinya dimulai/selesai dibanding kelas yang punya sesi pada pekan itu. Sesi di luar 18 pekan tidak ikut. */
export function ringkasPekan(sesi: Sesi[]) {
   const awal = awalPekan(sesi) ?? 0;
   const pekan = Array.from({ length: JUMLAH_PEKAN }, () => ({ kelas: new Set<string>(), terlaksana: new Set<string>() }));

   for (const item of sesi) {
      const isi = pekan[nomorPekan(awal, item.tanggal) - 1];
      isi?.kelas.add(item.id_kelas_kuliah);
      if (terlaksana(item)) isi?.terlaksana.add(item.id_kelas_kuliah);
   }
   return pekan.map((isi, i) => ({ pekan: i + 1, nilai: isi.terlaksana.size, total: isi.kelas.size }));
}
