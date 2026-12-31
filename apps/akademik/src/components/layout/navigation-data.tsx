import { BookUser, DatabaseIcon, DoorOpenIcon, Globe, GraduationCapIcon, HouseIcon, Settings } from "lucide-react";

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
      isActive: true,
   },
   {
      title: "portal",
      url: "/portal",
      icon: <DoorOpenIcon />,
      items: [
         {
            title: "mahasiswa",
            url: "/portal/mahasiswa",
         },
         {
            title: "pengumuman",
            url: "/portal/pengumuman",
         },
         {
            title: "kegiatan",
            url: "/portal/kegiatan",
            items: [
               {
                  title: "akademik",
                  url: "/portal/kegiatan/akademik",
               },
               {
                  title: "kalender",
                  url: "/portal/kegiatan/kalender",
               },
               {
                  title: "monitoring kalender",
                  url: "/portal/kegiatan/monitoring-kalender",
               },
            ],
         },
      ],
   },
   {
      title: "perkuliahan",
      url: "/perkuliahan",
      icon: <GraduationCapIcon />,
      items: [
         {
            title: "kurikulum",
            url: "/perkuliahan/kurikulum",
            items: [
               { title: "matakuliah", url: "/perkuliahan/kurikulum/matakuliah" },
               { title: "kurikulum prodi", url: "/perkuliahan/kurikulum/kurikulum-prodi" },
               { title: "template evaluasi", url: "/perkuliahan/kurikulum/template-evaluasi" },
               { title: "manajemen capaian", url: "/perkuliahan/kurikulum/manajemen-capaian" },
               { title: "tahun kurikulum", url: "/perkuliahan/kurikulum/tahun-kurikulum" },
            ],
         },
         {
            title: "kelas",
            url: "/perkuliahan/kelas",
            items: [
               { title: "kelas kuliah", url: "/perkuliahan/kelas/kelas-kuliah" },
               { title: "jadwal & presensi", url: "/perkuliahan/kelas/jadwal-dan-presensi" },
               { title: "pemutihan nilai", url: "/perkuliahan/kelas/pemutihan-nilai" },
               { title: "monitoring ruang", url: "/perkuliahan/kelas/monitoring-ruang" },
               { title: "rekap penggunaan ruang", url: "/perkuliahan/kelas/rekap-penggunaan-ruang" },
            ],
         },
         {
            title: "administrasi",
            url: "/perkuliahan/administrasi",
            items: [
               { title: "status semester", url: "/perkuliahan/administrasi/status-semester" },
               { title: "persetujuan KRS", url: "/perkuliahan/administrasi/persetujuan-krs" },
               { title: "pembimbing akademik", url: "/perkuliahan/administrasi/pembimbing-akademik" },
               { title: "paket kuliah", url: "/perkuliahan/administrasi/paket-kuliah" },
               { title: "evaluasi mahasiswa", url: "/perkuliahan/administrasi/evaluasi-mahasiswa" },
               { title: "transfer mahasiswa", url: "/perkuliahan/administrasi/transfer-mahasiswa" },
               { title: "berhenti studi", url: "/perkuliahan/administrasi/berhenti-studi" },
               { title: "konversi nilai", url: "/perkuliahan/administrasi/konversi-nilai" },
               { title: "mahasiswa keluar", url: "/perkuliahan/administrasi/mahasiswa-keluar" },
            ],
         },
         {
            title: "proposal tugas akhir",
            url: "/perkuliahan/proposal-tugas-akhir",
            items: [
               { title: "daftar", url: "/perkuliahan/proposal-tugas-akhir/daftar" },
               { title: "tahap", url: "/perkuliahan/proposal-tugas-akhir/tahap" },
               { title: "aturan", url: "/perkuliahan/proposal-tugas-akhir/aturan" },
               { title: "unsur nilai", url: "/perkuliahan/proposal-tugas-akhir/unsur-nilai" },
               { title: "komposisi nilai", url: "/perkuliahan/proposal-tugas-akhir/komposisi-nilai" },
            ],
         },
         {
            title: "data tugas akhir",
            url: "/perkuliahan/data-tugas-akhir",
            items: [
               { title: "aturan", url: "/perkuliahan/data-tugas-akhir/aturan" },
               { title: "daftar peserta", url: "/perkuliahan/data-tugas-akhir/daftar" },
               { title: "tahap", url: "/perkuliahan/data-tugas-akhir/tahap" },
               { title: "unsur nilai", url: "/perkuliahan/data-tugas-akhir/unsur-nilai" },
               { title: "referensi", url: "/perkuliahan/data-tugas-akhir/referensi" },
            ],
         },
         {
            title: "data yudisium",
            url: "/perkuliahan/data-yudisium",
            items: [
               { title: "peserta", url: "/perkuliahan/data-yudisium/peserta" },
               { title: "penomoran dokumen", url: "/perkuliahan/data-yudisium/penomoran-dokumen" },
               { title: "validasi berkas", url: "/perkuliahan/data-yudisium/validasi-berkas" },
               { title: "Eligible", url: "/perkuliahan/data-yudisium/eligible" },
               { title: "syarat yudisium", url: "/perkuliahan/data-yudisium/syarat-yudisium" },
               { title: "Syarat Yudisium Per Prodi", url: "/perkuliahan/data-yudisium/syarat-yudisium-per-prodi" },
               { title: "periode", url: "/perkuliahan/data-yudisium/periode" },
            ],
         },
         {
            title: "kegiatan pendukung",
            url: "/perkuliahan/kegiatan-pendukung",
         },
         {
            title: "Kuesioner",
            url: "/perkuliahan/kuesioner",
            items: [
               { title: "Pertanyaan", url: "/perkuliahan/kuesioner/pertanyaan" },
               { title: "jawaban", url: "/perkuliahan/kuesioner/jawaban" },
               { title: "EDOM", url: "/perkuliahan/kuesioner/edom" },
            ],
         },
         {
            title: "data wisuda",
            url: "/perkuliahan/data-wisuda",
            items: [
               { title: "periode", url: "/perkuliahan/data-wisuda/periode" },
               { title: "peserta", url: "/perkuliahan/data-wisuda/peserta" },
            ],
         },
         {
            title: "semester pendek",
            url: "/perkuliahan/semester-pendek",
            items: [
               { title: "periode", url: "/perkuliahan/semester-pendek/periode" },
               { title: "konfigurasi", url: "/perkuliahan/semester-pendek/konfigurasi" },
               { title: "buka matakuliah & kelas", url: "/perkuliahan/semester-pendek/buka-matakuliah-dan-kelas" },
               { title: "generate peserta", url: "/perkuliahan/semester-pendek/generate-peserta" },
            ],
         },
      ],
   },
   {
      title: "kemahasiswaan",
      url: "/kemahasiswaan",
      icon: <BookUser />,
      items: [
         {
            title: "aktivitas",
            url: "/kemahasiswaan/aktivitas",
            items: [
               {
                  title: "jenis aktivitas",
                  url: "/kemahasiswaan/aktivitas/jenis-aktivitas",
               },
               {
                  title: "kelompok aktivitas",
                  url: "/kemahasiswaan/aktivitas/kelompok-aktivitas",
               },
               {
                  title: "aktivitas & prestasi",
                  url: "/kemahasiswaan/aktivitas/aktivitas-dan-prestasi",
               },
               {
                  title: "validasi aktivitas",
                  url: "/kemahasiswaan/aktivitas/validasi-aktivitas",
               },
               {
                  title: "tingkat prestasi",
                  url: "/kemahasiswaan/aktivitas/tingkat-prestasi",
               },
               {
                  title: "jenis prestasi",
                  url: "/kemahasiswaan/aktivitas/jenis-prestasi",
               },
               {
                  title: "peringkat aktivitas",
                  url: "/kemahasiswaan/aktivitas/peringkat-aktivitas",
               },
               {
                  title: "jenis dokumen pendukung",
                  url: "/kemahasiswaan/aktivitas/jenis-dokumen-pendukung",
               },
            ],
         },
         {
            title: "SKPI",
            url: "/kemahasiswaan/skpi",
            items: [
               {
                  url: "/kemahasiswaan/skpi/settings-informasi",
                  title: "settings informasi",
               },
               {
                  url: "/kemahasiswaan/skpi/skpi-mahasiswa",
                  title: "SKPI Mahasiswa",
               },
            ],
         },
         {
            title: "laporan",
            url: "/kemahasiswaan/laporan",
         },
      ],
   },
   {
      title: "Kampus Merdeka",
      url: "/kampus-merdeka",
      icon: <Globe />,
      items: [
         {
            title: "mahasiswa",
            url: "/kampus-merdeka/mahasiswa",
         },
         {
            title: "kelas kuliah",
            url: "/kampus-merdeka/kelas-kuliah",
         },
      ],
   },
   {
      title: "data pelengkap",
      url: "/data-pelengkap",
      icon: <DatabaseIcon />,
      items: [
         {
            title: "perguruan tinggi",
            url: "/data-pelengkap/perguruan-tinggi",
            items: [
               { title: "data perguruan tinggi", url: "/data-pelengkap/perguruan-tinggi/data-perguruan-tinggi" },
               { title: "fakultas", url: "/data-pelengkap/perguruan-tinggi/fakultas" },
               { title: "program studi", url: "/data-pelengkap/perguruan-tinggi/program-studi" },
               { title: "konsentrasi", url: "/data-pelengkap/perguruan-tinggi/konsentrasi" },
               { title: "tingkat pendidikan", url: "/data-pelengkap/perguruan-tinggi/tingkat-pendidikan" },
               { title: "sistem kuliah", url: "/data-pelengkap/perguruan-tinggi/sistem-kuliah" },
               { title: "ruang kuliah", url: "/data-pelengkap/perguruan-tinggi/ruang-kuliah" },
               { title: "kegiatan akademik", url: "/data-pelengkap/perguruan-tinggi/kegiatan-akademik" },
               { title: "universitas luar", url: "/data-pelengkap/perguruan-tinggi/universitas-luar" },
               { title: "instansi", url: "/data-pelengkap/perguruan-tinggi/instansi" },
               { title: "kalender akademik", url: "/data-pelengkap/perguruan-tinggi/kalender-akademik" },
            ],
         },
         {
            title: "perkuliahan",
            url: "/data-pelengkap/perkuliahan",
            items: [
               { title: "jenis matakuliah", url: "/data-pelengkap/perkuliahan/jenis-matakuliah" },
               { title: "mapping jenis matakuliah", url: "/data-pelengkap/perkuliahan/mapping-jenis-matakuliah" },
               { title: "kelompok matakuliah", url: "/data-pelengkap/perkuliahan/kelompok-matakuliah" },
               { title: "bidang ilmu", url: "/data-pelengkap/perkuliahan/bidang-ilmu" },
               { title: "metode evaluasi", url: "/data-pelengkap/perkuliahan/metode-evaluasi" },
               { title: "unsur nilai", url: "/data-pelengkap/perkuliahan/unsur-nilai" },
               { title: "slot waktu", url: "/data-pelengkap/perkuliahan/slot-waktu" },
               { title: "status hadir", url: "/data-pelengkap/perkuliahan/status-hadir" },
               { title: "jenis pertemuan", url: "/data-pelengkap/perkuliahan/jenis-pertemuan" },
               { title: "kelompok perkuliahan", url: "/data-pelengkap/perkuliahan/kelompok-perkuliahan" },
               { title: "jenis kegiatan pendukung", url: "/data-pelengkap/perkuliahan/jenis-kegiatan-pendukung" },
               { title: "jenis sertifikat", url: "/data-pelengkap/perkuliahan/jenis-sertifikat" },
               { title: "penyelenggara sertifikat", url: "/data-pelengkap/perkuliahan/penyelenggara-sertifikat" },
            ],
         },
         {
            title: "biodata",
            url: "/data-pelengkap/biodata",
            items: [
               { title: "agama", url: "/data-pelengkap/biodata/agama" },
               { title: "pekerjaan", url: "/data-pelengkap/biodata/pekerjaan" },
               { title: "penghasilan", url: "/data-pelengkap/biodata/penghasilan" },
               { title: "suku", url: "/data-pelengkap/biodata/suku" },
               { title: "jas almamater", url: "/data-pelengkap/biodata/jas-almamater" },
            ],
         },
         {
            title: "mahasiswa",
            url: "/data-pelengkap/mahasiswa",
            items: [
               { title: "status mahasiswa", url: "/data-pelengkap/mahasiswa/status-mahasiswa" },
               { title: "jenis tinggal", url: "/data-pelengkap/mahasiswa/jenis-tinggal" },
               { title: "transportasi", url: "/data-pelengkap/mahasiswa/transportasi" },
               { title: "kebutuhan khusus", url: "/data-pelengkap/mahasiswa/kebutuhan-khusus" },
               { title: "jalur pendaftaran", url: "/data-pelengkap/mahasiswa/jalur-pendaftaran" },
            ],
         },
         {
            title: "pegawai",
            url: "/data-pelengkap/pegawai",
            items: [
               { title: "jenis pegawai", url: "/data-pelengkap/pegawai/jenis-pegawai" },
               { title: "golongan/pangkat", url: "/data-pelengkap/pegawai/golongan-pangkat" },
               { title: "jabatan fungsional", url: "/data-pelengkap/pegawai/jabatan-fungsional" },
               { title: "jabatan struktural", url: "/data-pelengkap/pegawai/jabatan-struktural" },
               { title: "predikat pegawai", url: "/data-pelengkap/pegawai/predikat-pegawai" },
               { title: "jenis honor", url: "/data-pelengkap/pegawai/jenis-honor" },
               { title: "tarif honor", url: "/data-pelengkap/pegawai/tarif-honor" },
               { title: "status keaktifan", url: "/data-pelengkap/pegawai/status-keaktifan" },
            ],
         },
         {
            title: "wilayah",
            url: "/data-pelengkap/wilayah",
            items: [
               { title: "negara", url: "/data-pelengkap/wilayah/negara" },
               { title: "provinsi", url: "/data-pelengkap/wilayah/provinsi" },
               { title: "kabupaten/kota", url: "/data-pelengkap/wilayah/kabupaten-kota" },
               { title: "kecamatan", url: "/data-pelengkap/wilayah/kecamatan" },
            ],
         },
      ],
   },
   {
      title: "settings",
      url: "/settings",
      icon: <Settings />,
      items: [
         {
            title: "Sync Data",
            url: "/settings/sync-data",
         },
         {
            title: "Periode Akademik",
            url: "/settings/periode-akademik",
         },
         {
            title: "Setting Prodi",
            url: "/settings/setting-prodi",
         },
         {
            title: "kuesioner layanan",
            url: "/settings/kuesioner-layanan",
            items: [
               { title: "kategori", url: "/settings/kuesioner/kategori" },
               { title: "daftar", url: "/settings/kuesioner/daftar" },
               { title: "jenis jawaban", url: "/settings/kuesioner/jenis-jawaban" },
            ],
         },
         {
            title: "biodata",
            url: "/data-pelengkap/biodata",
            items: [
               { title: "agama", url: "/data-pelengkap/biodata/agama" },
               { title: "pekerjaan", url: "/data-pelengkap/biodata/pekerjaan" },
               { title: "penghasilan", url: "/data-pelengkap/biodata/penghasilan" },
               { title: "suku", url: "/data-pelengkap/biodata/suku" },
               { title: "jenis almamater", url: "/data-pelengkap/biodata/jenis-almamater" },
            ],
         },
         {
            title: "mahasiswa",
            url: "/data-pelengkap/mahasiswa",
            items: [
               { title: "status mahasiswa", url: "/data-pelengkap/mahasiswa/status-mahasiswa" },
               { title: "jenis tinggal", url: "/data-pelengkap/mahasiswa/jenis-tinggal" },
               { title: "transportasi", url: "/data-pelengkap/mahasiswa/transportasi" },
               { title: "kebutuhan khusus", url: "/data-pelengkap/mahasiswa/kebutuhan-khusus" },
               { title: "jalur pendaftaran", url: "/data-pelengkap/mahasiswa/jalur-pendaftaran" },
            ],
         },
         {
            title: "pegawai",
            url: "/data-pelengkap/pegawai",
            items: [
               { title: "jenis pegawai", url: "/data-pelengkap/pegawai/jenis-pegawai" },
               { title: "golongan/pangkat", url: "/data-pelengkap/pegawai/golongan-pangkat" },
               { title: "jabatan fungsional", url: "/data-pelengkap/pegawai/jabatan-fungsional" },
               { title: "jabatan struktural", url: "/data-pelengkap/pegawai/jabatan-struktural" },
               { title: "predikat pegawai", url: "/data-pelengkap/pegawai/predikat-pegawai" },
               { title: "jenis honor", url: "/data-pelengkap/pegawai/jenis-honor" },
               { title: "tarif honor", url: "/data-pelengkap/pegawai/tarif-honor" },
               { title: "status keaktifan", url: "/data-pelengkap/pegawai/status-keaktifan" },
            ],
         },
         {
            title: "wilayah",
            url: "/data-pelengkap/wilayah",
            items: [
               { title: "negara", url: "/data-pelengkap/wilayah/negara" },
               { title: "provinsi", url: "/data-pelengkap/wilayah/provinsi" },
               { title: "kabupaten/kota", url: "/data-pelengkap/wilayah/kabupaten-kota" },
               { title: "kecamatan", url: "/data-pelengkap/wilayah/kecamatan" },
            ],
         },
      ],
   },
];
