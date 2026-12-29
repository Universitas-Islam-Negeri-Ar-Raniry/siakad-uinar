import HalamanDetail from "../component/halaman-detail";
import KartuBagian from "../component/kartu-bagian";
import { endpoint } from "../utils";
import GrafikPekan from "./component/grafik-pekan";
import KartuMetrik from "./component/kartu-metrik";
import TabelPerkuliahan from "./component/tabel-perkuliahan";
import { keteranganPekan, type DetailPerkuliahan, type KunciIndikator } from "./utils";

const TANPA_SESI = "Belum ada sesi perkuliahan";

type Metrik = {
   kunci: KunciIndikator;
   judul: string;
   info: string;
   satuan: string;
   kurang: (sisa: string) => string;
   lengkap: string;
   kosong: string;
};

const METRIK: Metrik[] = [
   {
      kunci: "kelas",
      judul: "Kelas Terlaksana",
      info: "Kelas aktif yang minimal satu sesinya sudah dimulai atau selesai, dibagi seluruh kelas aktif yang memiliki sesi.",
      satuan: "kelas",
      kurang: (sisa) => `${sisa} kelas belum terlaksana`,
      lengkap: "Semua kelas sudah terlaksana",
      kosong: TANPA_SESI,
   },
   {
      kunci: "pembelajaran",
      judul: "Aktivitas Pembelajaran",
      info: "Sesi yang sudah dimulai atau selesai, dibagi seluruh sesi aktif (terjadwal, dimulai, selesai).",
      satuan: "sesi",
      kurang: (sisa) => `${sisa} sesi belum dilaksanakan`,
      lengkap: "Semua sesi sudah dilaksanakan",
      kosong: TANPA_SESI,
   },
   {
      kunci: "materi",
      judul: "Kelengkapan Materi",
      info: "Sesi yang materinya sudah diisi di SIAKAD (rencana atau realisasi materi), dibagi seluruh sesi aktif.",
      satuan: "sesi",
      kurang: (sisa) => `${sisa} sesi belum memiliki materi`,
      lengkap: "Semua sesi sudah memiliki materi",
      kosong: TANPA_SESI,
   },
   {
      kunci: "presensi_mahasiswa",
      judul: "Kelengkapan Presensi Mahasiswa",
      info: "Sesi dimulai atau selesai yang presensinya terisi minimal untuk satu peserta kelas (KRS disetujui), dibagi seluruh sesi aktif.",
      satuan: "sesi",
      kurang: (sisa) => `${sisa} sesi belum memiliki presensi mahasiswa`,
      lengkap: "Presensi mahasiswa di semua sesi sudah terisi",
      kosong: TANPA_SESI,
   },
   {
      kunci: "presensi_dosen",
      judul: "Kelengkapan Presensi Dosen",
      info: "Sesi dimulai atau selesai yang minimal satu dosen pengampunya tercatat hadir, dibagi seluruh sesi aktif. SIAKAD belum mencatat presensi dosen, jadi angkanya belum tersedia.",
      satuan: "sesi",
      kurang: (sisa) => `${sisa} sesi belum memiliki presensi dosen`,
      lengkap: "Presensi dosen di semua sesi sudah lengkap",
      kosong: "Presensi dosen belum dicatat di SIAKAD",
   },
   {
      kunci: "kehadiran",
      judul: "Kehadiran Mahasiswa",
      info: "Presensi peserta kelas yang terhitung hadir pada sesi dimulai atau selesai, dibagi seluruh presensi yang tercatat pada sesi itu.",
      satuan: "presensi",
      kurang: (sisa) => `${sisa} presensi tidak terhitung hadir`,
      lengkap: "Semua presensi terhitung hadir",
      kosong: "Belum ada presensi pada sesi yang sudah dimulai",
   },
];

function Isi({ data, unit }: Readonly<{ data: DetailPerkuliahan; unit: string | null }>) {
   const { ringkasan, periode_lalu: lalu, pekan_berjalan: pekan } = data;
   const lingkup = unit ?? "semua prodi";
   const sampai = keteranganPekan(pekan);

   return (
      <>
         <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Metrik perkuliahan">
            {METRIK.map(({ kunci, ...metrik }) => (
               <KartuMetrik
                  key={kunci}
                  {...metrik}
                  keterangan={`Pada ${lingkup}${sampai}`}
                  data={ringkasan[kunci]}
                  lalu={lalu?.ringkasan[kunci] ?? null}
                  namaLalu={lalu?.nama ?? null}
               />
            ))}
         </section>
         <KartuBagian
            judul="Aktivitas Perkuliahan"
            info="Skor adalah rerata indikator perkuliahan tiap program studi. Presensi dosen belum dicatat di SIAKAD, jadi skor memakai lima indikator lainnya."
            periode={`${unit ? `Pada ${unit}` : "Di setiap prodi"}${sampai}`}
         >
            <TabelPerkuliahan data={data.per_prodi} />
         </KartuBagian>
         <KartuBagian
            judul="Kelas Terlaksana Tiap Pekan"
            info="Kelas yang sesinya dimulai atau selesai pada pekan itu, dibagi kelas yang memiliki sesi pada pekan yang sama. Pekan tanpa kelas tidak digambar."
            periode={`Rata-rata kelas yang dilaksanakan pada ${lingkup}${sampai}`}
         >
            <GrafikPekan data={data.per_pekan} pekanBerjalan={pekan} />
         </KartuBagian>
      </>
   );
}

export default function Page() {
   return (
      <HalamanDetail<DetailPerkuliahan> judul="Detail Perkuliahan" url={`${endpoint}/perkuliahan`} skeleton="beranda_perkuliahan">
         {(data, unit) => <Isi data={data} unit={unit} />}
      </HalamanDetail>
   );
}
