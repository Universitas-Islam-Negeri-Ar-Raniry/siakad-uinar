import {
   ClipboardCheckIcon,
   DatabaseIcon,
   FileTextIcon,
   GraduationCapIcon,
   HistoryIcon,
   HouseIcon,
   SettingsIcon,
   TimerIcon,
   UsersIcon,
} from "lucide-react";

export type NavItem = {
   title: string;
   url: string;
   icon?: React.ReactNode;
   isActive?: boolean;
   items?: Array<NavItem>;
};

export const navMainItems: Array<NavItem> = [
   {
      title: "beranda",
      url: "/beranda",
      icon: <HouseIcon />,
      isActive: false,
   },
   {
      title: "pendaftar",
      url: "/pendaftar",
      icon: <UsersIcon />,
      isActive: false,
   },
   {
      title: "one day service",
      url: "/one-day-service",
      icon: <TimerIcon />,
      isActive: false,
   },
   {
      title: "pembelajaran lampau",
      url: "/pembelajaran-lampau",
      icon: <HistoryIcon />,
      isActive: false,
      items: [
         {
            title: "RPL & Generate Mahasiswa",
            url: "/pembelajaran-lampau/rpl-dan-generate-mahasiswa",
         },
         {
            title: "master asesor RPL",
            url: "/pembelajaran-lampau/master-asesor-rpl",
         },
         {
            title: "seleksi RPL",
            url: "/pembelajaran-lampau/seleksi-rpl",
         },
         {
            title: "laporan",
            url: "/pembelajaran-lampau/laporan",
            items: [
               {
                  title: "pendaftar RPL",
                  url: "/pembelajaran-lampau/laporan/pendaftar-rpl",
               },
               {
                  title: "formulir RPL",
                  url: "/pembelajaran-lampau/laporan/formulir-rpl",
               },
               {
                  title: "SK penerimaan",
                  url: "/pembelajaran-lampau/laporan/sk-penerimaan",
               },
               {
                  title: "hasil penilaian",
                  url: "/pembelajaran-lampau/laporan/hasil-penilaian",
               },
            ],
         },
      ],
   },
   {
      title: "pengaturan",
      url: "/pengaturan",
      icon: <SettingsIcon />,
      isActive: false,
      items: [
         {
            title: "periode pendaftaran",
            url: "/pengaturan/periode-pendaftaran",
         },
         {
            title: "program studi",
            url: "/pengaturan/program-studi",
         },
         {
            title: "seleksi pendaftaran",
            url: "/pengaturan/seleksi-pendaftaran",
         },
         {
            title: "syarat seleksi",
            url: "/pengaturan/syarat-seleksi",
         },
         {
            title: "jadwal seleksi",
            url: "/pengaturan/jadwal-seleksi",
         },
         {
            title: "UKT",
            url: "/pengaturan/ukt",
         },
      ],
   },
   {
      title: "seleksi",
      url: "/seleksi",
      icon: <ClipboardCheckIcon />,
      isActive: false,
      items: [
         {
            title: "nilai seleksi",
            url: "/seleksi/nilai-seleksi",
         },
         {
            title: "syarat seleksi",
            url: "/seleksi/syarat-seleksi",
         },
         {
            title: "pengisian nilai",
            url: "/seleksi/pengisian-nilai",
         },
         {
            title: "kelengkapan syarat",
            url: "/seleksi/kelengkapan-syarat",
         },
         {
            title: "UKT pendaftar",
            url: "/seleksi/ukt-pendaftar",
         },
         {
            title: "KIP kuliah",
            url: "/seleksi/kip-kuliah",
         },
      ],
   },
   {
      title: "kelulusan",
      url: "/kelulusan",
      icon: <GraduationCapIcon />,
      isActive: false,
      items: [
         {
            title: "rekomendasi prodi",
            url: "/kelulusan/rekomendasi-prodi",
         },
         {
            title: "registrasi ulang",
            url: "/kelulusan/registrasi-ulang",
         },
         {
            title: "generate mahasiswa",
            url: "/kelulusan/generate-mahasiswa",
         },
         {
            title: "pembatalan NIM",
            url: "/kelulusan/pembatalan-nim",
         },
      ],
   },
   {
      title: "referensi",
      url: "/referensi",
      icon: <DatabaseIcon />,
      isActive: false,
      items: [
         {
            title: "pendaftar",
            url: "/referensi/pendaftar",
            items: [
               {
                  title: "gelombang",
                  url: "/referensi/pendaftar/gelombang",
               },
               {
                  title: "jalur pendaftaran",
                  url: "/referensi/pendaftar/jalur-pendaftaran",
               },
               {
                  title: "sistem kuliah",
                  url: "/referensi/pendaftar/sistem-kuliah",
               },
               {
                  title: "jenis program",
                  url: "/referensi/pendaftar/jenis-program",
               },
               {
                  title: "jenis pendaftaran",
                  url: "/referensi/pendaftar/jenis-pendaftaran",
               },
            ],
         },
         {
            title: "seleksi",
            url: "/referensi/seleksi",
            items: [
               {
                  title: "jenis seleksi",
                  url: "/referensi/seleksi/jenis-seleksi",
               },
               {
                  title: "komposisi seleksi",
                  url: "/referensi/seleksi/komposisi-seleksi",
               },
               {
                  title: "jenis syarat",
                  url: "/referensi/seleksi/jenis-syarat",
               },
               {
                  title: "syarat seleksi",
                  url: "/referensi/seleksi/syarat-seleksi",
               },
               {
                  title: "mata pelajaran",
                  url: "/referensi/seleksi/mata-pelajaran",
               },
               {
                  title: "penilaian rapor",
                  url: "/referensi/seleksi/penilaian-rapor",
               },
            ],
         },
         {
            title: "pendidikan",
            url: "/referensi/pendidikan",
            items: [
               {
                  title: "jenis institusi",
                  url: "/referensi/pendidikan/jenis-institusi",
               },
               {
                  title: "pemetaan jenjang",
                  url: "/referensi/pendidikan/pemetaan-jenjang",
               },
               {
                  title: "sekolah",
                  url: "/referensi/pendidikan/sekolah",
               },
               {
                  title: "perguruan tinggi",
                  url: "/referensi/pendidikan/perguruan-tinggi",
               },
               {
                  title: "prodi perguruan tinggi",
                  url: "/referensi/pendidikan/prodi-perguruan-tinggi",
               },
            ],
         },
         {
            title: "wilayah",
            url: "/referensi/wilayah",
            items: [
               {
                  title: "negara",
                  url: "/referensi/wilayah/negara",
               },
               {
                  title: "provinsi",
                  url: "/referensi/wilayah/provinsi",
               },
               {
                  title: "kabupaten/kota",
                  url: "/referensi/wilayah/kab-kota",
               },
               {
                  title: "kecamatan",
                  url: "/referensi/wilayah/kecamatan",
               },
            ],
         },
         {
            title: "biodata",
            url: "/referensi/biodata",
            items: [
               {
                  title: "agama",
                  url: "/referensi/biodata/agama",
               },
               {
                  title: "pekerjaan",
                  url: "/referensi/biodata/pekerjaan",
               },
               {
                  title: "penghasilan",
                  url: "/referensi/biodata/penghasilan",
               },
               {
                  title: "jas almamater",
                  url: "/referensi/biodata/jas-almamater",
               },
            ],
         },
         {
            title: "pelengkap",
            url: "/referensi/pelengkap",
            items: [
               {
                  title: "ruang",
                  url: "/referensi/pelengkap/ruang",
               },
               {
                  title: "rekomendasi",
                  url: "/referensi/pelengkap/rekomendasi",
               },
               {
                  title: "pertanyaan kuesioner",
                  url: "/referensi/pelengkap/pertanyaan-kuesioner",
               },
            ],
         },
         {
            title: "jenis dokumen RPL",
            url: "/referensi/jenis-dokumen-rpl",
         },
      ],
   },
   {
      title: "laporan",
      url: "/laporan",
      icon: <FileTextIcon />,
      isActive: false,
      items: [
         {
            title: "pendaftar",
            url: "/laporan/pendaftar",
            items: [
               {
                  title: "biodata",
                  url: "/laporan/pendaftar/biodata",
               },
               {
                  title: "UKT",
                  url: "/laporan/pendaftar/ukt",
               },
               {
                  title: "bidikmisi",
                  url: "/laporan/pendaftar/bidikmisi",
               },
               {
                  title: "pendaftar per tahap",
                  url: "/laporan/pendaftar/pendaftar-per-tahap",
               },
               {
                  title: "bukti pendaftaran",
                  url: "/laporan/pendaftar/bukti-pendaftaran",
               },
               {
                  title: "pilihan prodi pendaftar",
                  url: "/laporan/pendaftar/pilihan-prodi-pendaftar",
               },
               {
                  title: "rekomendasi pendaftar",
                  url: "/laporan/pendaftar/rekomendasi-pendaftar",
               },
               {
                  title: "perhitungan UKT pendaftar",
                  url: "/laporan/pendaftar/perhitungan-ukt-pendaftar",
               },
            ],
         },
         {
            title: "seleksi",
            url: "/laporan/seleksi",
            items: [
               { title: "Hasil/Nilai Seleksi", url: "/laporan/seleksi/hasil-seleksi" },
               { title: "Presensi Ruang Ujian", url: "/laporan/seleksi/presesnsi-ruang-ujian" },
               { title: "Daftar Hadir", url: "/laporan/seleksi/daftar-hadir" },
               { title: "Jadwal", url: "/laporan/seleksi/jadwal" },
               { title: "Kartu Ujian", url: "/laporan/seleksi/kartu-ujian" },
               { title: "Rekap Nilai Rapor", url: "/laporan/seleksi/rekap-nilai-rapor" },
            ],
         },
         {
            title: "kelulusan",
            url: "/laporan/kelulusan",
            items: [
               { title: "Rekomendasi Prodi", url: "/laporan/kelulusan/rekomendasi-prodi" },
               { title: "Daftar Ulang", url: "/laporan/kelulusan/daftar-ulang" },
               { title: "Cetak KTM", url: "/laporan/kelulusan/cetak-ktm" },
               { title: "Letter of Acceptance (LoA)", url: "/laporan/kelulusan/loa" },
               { title: "Surat Pernyataan", url: "/laporan/kelulusan/surat-pernyataan" },
            ],
         },
         {
            title: "rekapitulasi",
            url: "/laporan/rekapitulasi",
            items: [
               { title: "Prodi Pendaftar", url: "/laporan/rekapitulasi/prodi-pendaftar" },
               { title: "Kuota UKT", url: "/laporan/rekapitulasi/kuota-ukt" },
               { title: "Bidikmisi", url: "/laporan/rekapitulasi/bidikmisi" },
               { title: "Rekomendasi Prodi", url: "/laporan/rekapitulasi/rekomendasi-prodi" },
               { title: "Sekolah Pendaftar", url: "/laporan/rekapitulasi/sekolah-pendaftar" },
               { title: "Rekap Kota Pendaftar", url: "/laporan/rekapitulasi/rekap-kota-pendaftar" },
               { title: "Laporan Daftar Kuesioner", url: "/laporan/rekapitulasi/laporan-daftar-kuesioner" },
               { title: "Rekap Persentase Kuesioner", url: "/laporan/rekapitulasi/rekap-persentase-kuesioner" },
               { title: "Rekap Ukuran Jas Almamater", url: "/laporan/rekapitulasi/rekap-ukuran-jan-almamater" },
            ],
         },
      ],
   },
];
