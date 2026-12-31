import { FastifyInstance, FastifyPluginOptions } from "fastify";
import { userController } from "./auth/controller";
import { dataPelengkapPerguruanTinggiKonsentrasiController } from "./modules/data-pelengkap/perguruan-tinggi/konsentrasi/controller";
import { dataPelengkapPerguruanTinggiSistemKuliah } from "./modules/data-pelengkap/perguruan-tinggi/sistem-kuliah/controller";
import { dataPelengkapPerguruanTinggiRuangKuliahController } from "./modules/data-pelengkap/perguruan-tinggi/ruang-kuliah/controller";
import { dataPelengkapPerguruanTinggiKegiatanAkademikController } from "./modules/data-pelengkap/perguruan-tinggi/kegiatan-akademik/controller";
import { dataPelengkapPerguruanTinggiUniversitasLuarController } from "./modules/data-pelengkap/perguruan-tinggi/universitas-luar/controller";
import { dataPelengkapPerguruanTinggiInstansiController } from "./modules/data-pelengkap/perguruan-tinggi/instansi/controller";
import { dataPelengkapPerguruanTinggiKalenderAkademikController } from "./modules/data-pelengkap/perguruan-tinggi/kalender-akademik/controller";
import { dataPelengkapPerguruanTinggiFakultasController } from "./modules/data-pelengkap/perguruan-tinggi/fakultas/controller";
import { dataPelengkapanPerkuliahanJenisMatakuliah } from "./modules/data-pelengkap/perkuliahan/jenis-matakuliah/controller";
import { dataPelengkapanPerkuliahanMappingJenisMatakuliah } from "./modules/data-pelengkap/perkuliahan/mapping-jenis-matakuliah/controller";
import { dataPelengkapanPerkuliahanKelompokMatakuliahController } from "./modules/data-pelengkap/perkuliahan/kelompok-matakuliah/controller";
import { dataPelengkapanPerkuliahanBidangIlmuController } from "./modules/data-pelengkap/perkuliahan/bidang-ilmu/controller";
import { dataPelengkapanPerkuliahanMetodeEvaluasiController } from "./modules/data-pelengkap/perkuliahan/metode-evaluasi/controller";
import { dataPelengkapanPerkuliahanUnsurNilaiController } from "./modules/data-pelengkap/perkuliahan/unsur-nilai/controller";
import { dataPelengkapanPerkuliahanSlotWaktuController } from "./modules/data-pelengkap/perkuliahan/slot-waktu/controller";
import { dataPelengkapanPerkuliahanStatusHadirController } from "./modules/data-pelengkap/perkuliahan/status-hadir/controller";
import { dataPelengkapanPerkuliahanJenisPertemuanController } from "./modules/data-pelengkap/perkuliahan/jenis-pertemuan/controller";
import { dataPelengkapanPerkuliahanKelompokPerkuliahanController } from "./modules/data-pelengkap/perkuliahan/kelompok-perkuliahan/controller";
import { dataPelengkapanPerkuliahanJenisKegiatanPendukungController } from "./modules/data-pelengkap/perkuliahan/jenis-kegiatan-pendukung/controller";
import { dataPelengkapBiodataAgamaController } from "./modules/data-pelengkap/biodata/agama/controller";
import { dataPelengkapBiodataPekerjaanController } from "./modules/data-pelengkap/biodata/pekerjaan/controller";
import { dataPelengkapBiodataPenghasilanController } from "./modules/data-pelengkap/biodata/penghasilan/controller";
import { dataPelengkapBiodataSukuController } from "./modules/data-pelengkap/biodata/suku/controller";
import { dataPelengkapBiodataJasAlmamaterController } from "./modules/data-pelengkap/biodata/jas-almamater/controller";
import { dataPelengkapMahasiswaStatusMahasiswaController } from "./modules/data-pelengkap/mahasiswa/status-mahasiswa/controller";
import { dataPelengkapPerguruanTinggiProgramStudiController } from "./modules/data-pelengkap/perguruan-tinggi/program-studi/controller";
import { dataPelengkapPerguruanTinggiTingkatPendidikanController } from "./modules/data-pelengkap/perguruan-tinggi/tingkat-pendidikan/controller";
import { dataPelengkapMahasiswaJenisTinggalController } from "./modules/data-pelengkap/mahasiswa/jenis-tinggal/controller";
import { dataPelengkapMahasiswaTransportasiController } from "./modules/data-pelengkap/mahasiswa/transportasi/controller";
import { dataPelengkapMahasiswaKebutuhanKhususController } from "./modules/data-pelengkap/mahasiswa/kebutuhan-khusus/controller";
import { dataPelengkapMahasiswaJalurPendaftaranController } from "./modules/data-pelengkap/mahasiswa/jalur-pendaftaran/controller";
import { dataPelengkapWilayahNegaraController } from "./modules/data-pelengkap/wilayah/negara/controller";
import { dataPelengkapWilayahProvinsiController } from "./modules/data-pelengkap/wilayah/provinsi/controller";
import { dataPelengkapWilayahKabupatenKotaController } from "./modules/data-pelengkap/wilayah/kabupaten-kota/controller";
import { dataPelengkapWilayahKecamatanController } from "./modules/data-pelengkap/wilayah/kecamatan/controller";
import { perkuliahanKurikulumTahunKurikulumController } from "./modules/perkuliahan/kurikulum/tahun-kurikulum/controller";
import { perkuliahanKurikulumMatakuliahController } from "./modules/perkuliahan/kurikulum/matakuliah/controller";
import { perkuliahanKurikulumManajemenCapaianController } from "./modules/perkuliahan/kurikulum/manajemen-capaian/controller";
import { perkuliahanKurikulumKurikulumProdiController } from "./modules/perkuliahan/kurikulum/kurikulum-prodi/controller";
import { portalMahasiswaController } from "./modules/portal/mahasiswa/controller";
import { perkuliahanKelasKelasKuliahController } from "./modules/perkuliahan/kelas/kelas-kuliah/controller";
import { settingsPeriodeAkademikController } from "./modules/settings/periode-akademik/controller";
import { settingsSyncMatakuliahController } from "./modules/settings/sync/matakuliah/controller";
import { settingsSyncJobStatusController } from "./modules/settings/sync/job-status/controller";
import { settingsSyncKelasKuliahController } from "./modules/settings/sync/kelas-kuliah/controller";
import { settingsSyncRosterPerkuliahanController } from "./modules/settings/sync/roster-perkuliahan/controller";
import { settingsSyncStatusSemesterMahasiswaController } from "./modules/settings/sync/status-semester-mahasiswa/controller";
import { berandaController } from "./modules/beranda/controller";
import { settingsSyncMahasiswaLulusDOController } from "./modules/settings/sync/mahasiswa-lulus-do/controller";
import { berandaSyncStatistikKTWController } from "./modules/settings/sync/statistik-ktw/controller";
import { perkuliahanAdministrasiPembimbingAkademikController } from "./modules/perkuliahan/administrasi/pembimbing-akademik/controller";
import { perkuliahanAdministrasiEvaluasiMahasiswaController } from "./modules/perkuliahan/administrasi/evaluasi-mahasiswa/controller";
import { settingsSyncKRSMahasiswaController } from "./modules/settings/sync/krs-mahasiswa/controller";
import { settingsSyncNilaiMahasiswaController } from "./modules/settings/sync/nilai-mahasiswa/controller";
import { settingsSyncKurikulumProgramStudiController } from "./modules/settings/sync/kurikulum-program-studi/controller";
import { settingsSyncMatakuliahKurikulumProgramStudiController } from "./modules/settings/sync/matakuliah-kurikulum/controller";
import { settingsSyncMatakuliahPrasyaratKurikulumController } from "./modules/settings/sync/matakuliah-kurikulum-prasyarat/controller";
import { perkuliahanAdministrasiPersetujuanKrsController } from "./modules/perkuliahan/administrasi/persetujuan-krs/controller";
import { perkuliahanAdministrasiStatusSemesterController } from "./modules/perkuliahan/administrasi/status-semester/controller";
import { perkuliahanAdministrasiMahasiswaKeluarController } from "./modules/perkuliahan/administrasi/mahasiswa-keluar/controller";
import { perkuliahanProposalTugasAkhirDaftarController } from "./modules/perkuliahan/proposal-tugas-akhir/daftar/controller";
import { perkuliahanProposalTugasAkhirTahapController } from "./modules/perkuliahan/proposal-tugas-akhir/tahap/controller";
import { perkuliahanProposalTugasAkhirAturanController } from "./modules/perkuliahan/proposal-tugas-akhir/aturan/controller";
import { perkuliahanProposalTugasAkhirUnsurNilaiController } from "./modules/perkuliahan/proposal-tugas-akhir/unsur-nilai/controller";
import { perkuliahanProposalTugasAkhirKomposisiNilaiController } from "./modules/perkuliahan/proposal-tugas-akhir/komposisi-nilai/controller";
import { perkuliahanDataTugasAkhirReferensiController } from "./modules/perkuliahan/data-tugas-akhir/referensi/controller";
import { portalPengumumanController } from "./modules/portal/pengumuman/controller";
import { portalKegiatanAkademikController } from "./modules/portal/kegiatan/akademik/controller";
import { portalKegiatanKalenderController } from "./modules/portal/kegiatan/kalender/controller";
import { perkuliahanKelasPemutihanNilaiController } from "./modules/perkuliahan/kelas/pemutihan-nilai/controller";
import { perkuliahanKelasMonitoringRuangController } from "./modules/perkuliahan/kelas/monitoring-ruang/controller";
import { perkuliahanKelasRekapPenggunaanRuangController } from "./modules/perkuliahan/kelas/rekap-penggunaan-ruang/controller";
import { settingsKuesionerKategoriController } from "./modules/settings/kuesioner/kategori/controller";
import { perkuliahanKuesionerEDOMController } from "./modules/perkuliahan/kuesioner/edom/controller";
import { perkuliahanKuesionerPertanyaanController } from "./modules/perkuliahan/kuesioner/pertanyaan/controller";
import { perkuliahanKuesionerJawabanController } from "./modules/perkuliahan/kuesioner/jawaban/controller";
import { perkuliahanAdministrasiTransferMahasiswaRepository } from "./modules/perkuliahan/administrasi/transfer-mahasiswa/controller";
import { portalKegiatanMonitoringKalenderController } from "./modules/portal/kegiatan/monitoring-kalender/controller";
import { perkuliahanAdministrasiKonversiNilaiController } from "./modules/perkuliahan/administrasi/konversi-nilai/controller";
import { perkuliahanDataYudisiumPeriodeController } from "./modules/perkuliahan/data-yudisium/periode/controller";
import { perkuliahanDataYudisiumSyaratYudisiumController } from "./modules/perkuliahan/data-yudisium/syarat-yudisium/controller";
import { perkuliahanDataYudisiumSyaratYudisiumPerProdiController } from "./modules/perkuliahan/data-yudisium/syarat-yudisium-per-prodi/controller";
import { perkuliahanDataYudisiiumPesertaController } from "./modules/perkuliahan/data-yudisium/peserta/controller";
import { perkuliahanKegiatanPendukungController } from "./modules/perkuliahan/kegiatan-pendukung/controller";
import { perkuliahanDataYudisiumPenomoranDokumenController } from "./modules/perkuliahan/data-yudisium/penomoran-dokumen/controller";
import { perkuliahanDataTugasAkhirUnsurNilai } from "./modules/perkuliahan/data-tugas-akhir/unsur-nilai/controller";
import { perkuliahanDataTugasAkhirAturanController } from "./modules/perkuliahan/data-tugas-akhir/aturan/controller";
import { perkuliahanDataTugasAkhirTahapController } from "./modules/perkuliahan/data-tugas-akhir/tahap/controller";
import { perkuliahanDataTugasAkhirDaftarController } from "./modules/perkuliahan/data-tugas-akhir/daftar/controller";
import { perkuliahanKelasJadwalDanPresensiController } from "./modules/perkuliahan/kelas/jadwal-dan-presensi/controller";
import { perkuliahanDataWisudaPeriodeController } from "./modules/perkuliahan/data-wisuda/periode/controller";
import { perkuliahanDataWisudaPesertaController } from "./modules/perkuliahan/data-wisuda/peserta/controller";
import { perkuliahanSemesterPendekPeriodeController } from "./modules/perkuliahan/semester-pendek/periode/controller";
import { perkuliahanSemesterPendekKonfigurasiController } from "./modules/perkuliahan/semester-pendek/konfigurasi/controller";
import { kemahasiswaanAktivitasJenisAktivitasController } from "./modules/kemahasiswaan/aktivitas/jenis-aktivitas/controller";
import { kemahasiswaanAktivitasKelompokAktivitasController } from "./modules/kemahasiswaan/aktivitas/kelompok-aktivitas/controller";
import { kemahasiswaanAktivitasTingkatPrestasiController } from "./modules/kemahasiswaan/aktivitas/tingkat-prestasi/controller";
import { kemahasiswaanAktivitasJenisPrestasiController } from "./modules/kemahasiswaan/aktivitas/jenis-prestasi/controller";
import { kemahasiswaanAktivitasPeringkatAktivitasController } from "./modules/kemahasiswaan/aktivitas/peringkat-aktivitas/controller";
import { kemahasiswaanAktivitasJenisDokumenPendukungController } from "./modules/kemahasiswaan/aktivitas/jenis-dokumen-pendukung/controller";
import { kemahasiswaanAktivitasAktivitasDanPrestasiController } from "./modules/kemahasiswaan/aktivitas/aktivitas-dan-prestasi/controller";
import { kemahasiswaanAktivitasValidasiAktivitasController } from "./modules/kemahasiswaan/aktivitas/validasi-aktivitas/controller";
import { kemahasiswaanSkpiSettingsInformasiController } from "./modules/kemahasiswaan/skpi/settings-informasi/controller";
import { kemahasiswaanSKPISKPIMahasiswaController } from "./modules/kemahasiswaan/skpi/skpi-mahasiswa/controller";
import { dataPelengkapPerguruanTinggiDataPerguruanTinggiController } from "./modules/data-pelengkap/perguruan-tinggi/data-perguruan-tinggi/controller";

interface RouteGroup {
   prefix: string;
   children?: RouteGroup[];
   controller?: ((app: FastifyInstance, opts: FastifyPluginOptions) => Promise<void>)[];
}

export const routes: RouteGroup[] = [
   {
      prefix: "/auth",
      controller: [userController],
   },
   {
      prefix: "/beranda",
      children: [
         { prefix: "", controller: [berandaController] },
         { prefix: "/statistik-ktw", controller: [berandaSyncStatistikKTWController] },
      ],
   },
   {
      prefix: "/portal",
      children: [
         { prefix: "/mahasiswa", controller: [portalMahasiswaController] },
         { prefix: "/pengumuman", controller: [portalPengumumanController] },
         {
            prefix: "/kegiatan",
            children: [
               { prefix: "/akademik", controller: [portalKegiatanAkademikController] },
               { prefix: "/kalender", controller: [portalKegiatanKalenderController] },
               { prefix: "/monitoring-kalender", controller: [portalKegiatanMonitoringKalenderController] },
            ],
         },
      ],
   },
   {
      prefix: "/data-pelengkap",
      children: [
         {
            prefix: "/perguruan-tinggi",
            children: [
               {
                  prefix: "/data-perguruan-tinggi",
                  controller: [dataPelengkapPerguruanTinggiDataPerguruanTinggiController],
               },
               {
                  prefix: "/fakultas",
                  controller: [dataPelengkapPerguruanTinggiFakultasController],
               },
               {
                  prefix: "/program-studi",
                  controller: [dataPelengkapPerguruanTinggiProgramStudiController],
               },
               {
                  prefix: "/konsentrasi",
                  controller: [dataPelengkapPerguruanTinggiKonsentrasiController],
               },
               {
                  prefix: "/tingkat-pendidikan",
                  controller: [dataPelengkapPerguruanTinggiTingkatPendidikanController],
               },
               {
                  prefix: "/sistem-kuliah",
                  controller: [dataPelengkapPerguruanTinggiSistemKuliah],
               },
               {
                  prefix: "/ruang-kuliah",
                  controller: [dataPelengkapPerguruanTinggiRuangKuliahController],
               },
               {
                  prefix: "/kegiatan-akademik",
                  controller: [dataPelengkapPerguruanTinggiKegiatanAkademikController],
               },
               {
                  prefix: "/universitas-luar",
                  controller: [dataPelengkapPerguruanTinggiUniversitasLuarController],
               },
               {
                  prefix: "/instansi",
                  controller: [dataPelengkapPerguruanTinggiInstansiController],
               },
               {
                  prefix: "/kalender-akademik",
                  controller: [dataPelengkapPerguruanTinggiKalenderAkademikController],
               },
            ],
         },
         {
            prefix: "/perkuliahan",
            children: [
               {
                  prefix: "/jenis-matakuliah",
                  controller: [dataPelengkapanPerkuliahanJenisMatakuliah],
               },
               {
                  prefix: "/mapping-jenis-matakuliah",
                  controller: [dataPelengkapanPerkuliahanMappingJenisMatakuliah],
               },
               {
                  prefix: "/kelompok-matakuliah",
                  controller: [dataPelengkapanPerkuliahanKelompokMatakuliahController],
               },
               {
                  prefix: "/bidang-ilmu",
                  controller: [dataPelengkapanPerkuliahanBidangIlmuController],
               },
               {
                  prefix: "/metode-evaluasi",
                  controller: [dataPelengkapanPerkuliahanMetodeEvaluasiController],
               },
               {
                  prefix: "/unsur-nilai",
                  controller: [dataPelengkapanPerkuliahanUnsurNilaiController],
               },
               {
                  prefix: "/slot-waktu",
                  controller: [dataPelengkapanPerkuliahanSlotWaktuController],
               },
               {
                  prefix: "/status-hadir",
                  controller: [dataPelengkapanPerkuliahanStatusHadirController],
               },
               {
                  prefix: "/jenis-pertemuan",
                  controller: [dataPelengkapanPerkuliahanJenisPertemuanController],
               },
               {
                  prefix: "/kelompok-perkuliahan",
                  controller: [dataPelengkapanPerkuliahanKelompokPerkuliahanController],
               },
               {
                  prefix: "/jenis-kegiatan-pendukung",
                  controller: [dataPelengkapanPerkuliahanJenisKegiatanPendukungController],
               },
            ],
         },
         {
            prefix: "/biodata",
            children: [
               {
                  prefix: "/agama",
                  controller: [dataPelengkapBiodataAgamaController],
               },
               {
                  prefix: "/pekerjaan",
                  controller: [dataPelengkapBiodataPekerjaanController],
               },
               {
                  prefix: "/penghasilan",
                  controller: [dataPelengkapBiodataPenghasilanController],
               },
               {
                  prefix: "/suku",
                  controller: [dataPelengkapBiodataSukuController],
               },
               {
                  prefix: "/jas-almamater",
                  controller: [dataPelengkapBiodataJasAlmamaterController],
               },
            ],
         },
         {
            prefix: "/mahasiswa",
            children: [
               {
                  prefix: "/status-mahasiswa",
                  controller: [dataPelengkapMahasiswaStatusMahasiswaController],
               },
               {
                  prefix: "/jenis-tinggal",
                  controller: [dataPelengkapMahasiswaJenisTinggalController],
               },
               {
                  prefix: "/transportasi",
                  controller: [dataPelengkapMahasiswaTransportasiController],
               },
               {
                  prefix: "/kebutuhan-khusus",
                  controller: [dataPelengkapMahasiswaKebutuhanKhususController],
               },
               {
                  prefix: "/jalur-pendaftaran",
                  controller: [dataPelengkapMahasiswaJalurPendaftaranController],
               },
            ],
         },
         {
            prefix: "/wilayah",
            children: [
               {
                  prefix: "/negara",
                  controller: [dataPelengkapWilayahNegaraController],
               },
               {
                  prefix: "/provinsi",
                  controller: [dataPelengkapWilayahProvinsiController],
               },
               {
                  prefix: "/kabupaten-kota",
                  controller: [dataPelengkapWilayahKabupatenKotaController],
               },
               {
                  prefix: "/kecamatan",
                  controller: [dataPelengkapWilayahKecamatanController],
               },
            ],
         },
      ],
   },
   {
      prefix: "/perkuliahan",
      children: [
         {
            prefix: "/kelas",
            children: [
               {
                  prefix: "/kelas-kuliah",
                  controller: [perkuliahanKelasKelasKuliahController],
               },
               {
                  prefix: "/pemutihan-nilai",
                  controller: [perkuliahanKelasPemutihanNilaiController],
               },
               {
                  prefix: "/monitoring-ruang",
                  controller: [perkuliahanKelasMonitoringRuangController],
               },
               {
                  prefix: "/rekap-penggunaan-ruang",
                  controller: [perkuliahanKelasRekapPenggunaanRuangController],
               },
               {
                  prefix: "/jadwal-dan-presensi",
                  controller: [perkuliahanKelasJadwalDanPresensiController],
               },
            ],
         },
         {
            prefix: "/kurikulum",
            children: [
               {
                  prefix: "/matakuliah",
                  controller: [perkuliahanKurikulumMatakuliahController],
               },
               {
                  prefix: "/tahun-kurikulum",
                  controller: [perkuliahanKurikulumTahunKurikulumController],
               },
               {
                  prefix: "/manajemen-capaian",
                  controller: [perkuliahanKurikulumManajemenCapaianController],
               },
               {
                  prefix: "/kurikulum-prodi",
                  controller: [perkuliahanKurikulumKurikulumProdiController],
               },
            ],
         },
         {
            prefix: "/administrasi",
            children: [
               {
                  prefix: "/pembimbing-akademik",
                  controller: [perkuliahanAdministrasiPembimbingAkademikController],
               },
               {
                  prefix: "/evaluasi-mahasiswa",
                  controller: [perkuliahanAdministrasiEvaluasiMahasiswaController],
               },
               {
                  prefix: "/persetujuan-krs",
                  controller: [perkuliahanAdministrasiPersetujuanKrsController],
               },
               {
                  prefix: "/status-semester",
                  controller: [perkuliahanAdministrasiStatusSemesterController],
               },
               {
                  prefix: "/mahasiswa-keluar",
                  controller: [perkuliahanAdministrasiMahasiswaKeluarController],
               },
               {
                  prefix: "/transfer-mahasiswa",
                  controller: [perkuliahanAdministrasiTransferMahasiswaRepository],
               },
               {
                  prefix: "/konversi-nilai",
                  controller: [perkuliahanAdministrasiKonversiNilaiController],
               },
            ],
         },
         {
            prefix: "/proposal-tugas-akhir",
            children: [
               {
                  prefix: "/tahap",
                  controller: [perkuliahanProposalTugasAkhirTahapController],
               },
               {
                  prefix: "/daftar",
                  controller: [perkuliahanProposalTugasAkhirDaftarController],
               },
               {
                  prefix: "/aturan",
                  controller: [perkuliahanProposalTugasAkhirAturanController],
               },
               {
                  prefix: "/unsur-nilai",
                  controller: [perkuliahanProposalTugasAkhirUnsurNilaiController],
               },
               {
                  prefix: "/komposisi-nilai",
                  controller: [perkuliahanProposalTugasAkhirKomposisiNilaiController],
               },
            ],
         },
         {
            prefix: "/data-tugas-akhir",
            children: [
               {
                  prefix: "/daftar",
                  controller: [perkuliahanDataTugasAkhirDaftarController],
               },
               {
                  prefix: "/referensi",
                  controller: [perkuliahanDataTugasAkhirReferensiController],
               },
               {
                  prefix: "/unsur-nilai",
                  controller: [perkuliahanDataTugasAkhirUnsurNilai],
               },
               {
                  prefix: "/aturan",
                  controller: [perkuliahanDataTugasAkhirAturanController],
               },
               {
                  prefix: "/tahap",
                  controller: [perkuliahanDataTugasAkhirTahapController],
               },
            ],
         },
         {
            prefix: "/kuesioner",
            children: [
               {
                  prefix: "/edom",
                  controller: [perkuliahanKuesionerEDOMController],
               },
               {
                  prefix: "/pertanyaan",
                  controller: [perkuliahanKuesionerPertanyaanController],
               },
               {
                  prefix: "/jawaban",
                  controller: [perkuliahanKuesionerJawabanController],
               },
            ],
         },
         {
            prefix: "/data-yudisium",
            children: [
               {
                  prefix: "/periode",
                  controller: [perkuliahanDataYudisiumPeriodeController],
               },
               {
                  prefix: "/syarat-yudisium",
                  controller: [perkuliahanDataYudisiumSyaratYudisiumController],
               },
               {
                  prefix: "/syarat-yudisium-per-prodi",
                  controller: [perkuliahanDataYudisiumSyaratYudisiumPerProdiController],
               },
               {
                  prefix: "/peserta",
                  controller: [perkuliahanDataYudisiiumPesertaController],
               },
               {
                  prefix: "/penomoran-dokumen",
                  controller: [perkuliahanDataYudisiumPenomoranDokumenController],
               },
            ],
         },
         {
            prefix: "/kegiatan-pendukung",
            controller: [perkuliahanKegiatanPendukungController],
         },
         {
            prefix: "/data-wisuda",
            children: [
               {
                  prefix: "/periode",
                  controller: [perkuliahanDataWisudaPeriodeController],
               },
               {
                  prefix: "/peserta",
                  controller: [perkuliahanDataWisudaPesertaController],
               },
            ],
         },
         {
            prefix: "/semester-pendek",
            children: [
               {
                  prefix: "/periode",
                  controller: [perkuliahanSemesterPendekPeriodeController],
               },
               {
                  prefix: "/konfigurasi",
                  controller: [perkuliahanSemesterPendekKonfigurasiController],
               },
            ],
         },
      ],
   },
   {
      prefix: "/kemahasiswaan",
      children: [
         {
            prefix: "/aktivitas",
            children: [
               {
                  prefix: "/jenis-aktivitas",
                  controller: [kemahasiswaanAktivitasJenisAktivitasController],
               },
               {
                  prefix: "/kelompok-aktivitas",
                  controller: [kemahasiswaanAktivitasKelompokAktivitasController],
               },
               {
                  prefix: "/tingkat-prestasi",
                  controller: [kemahasiswaanAktivitasTingkatPrestasiController],
               },
               {
                  prefix: "/jenis-prestasi",
                  controller: [kemahasiswaanAktivitasJenisPrestasiController],
               },
               {
                  prefix: "/peringkat-aktivitas",
                  controller: [kemahasiswaanAktivitasPeringkatAktivitasController],
               },
               {
                  prefix: "/jenis-dokumen-pendukung",
                  controller: [kemahasiswaanAktivitasJenisDokumenPendukungController],
               },
               {
                  prefix: "/aktivitas-dan-prestasi",
                  controller: [kemahasiswaanAktivitasAktivitasDanPrestasiController],
               },
               {
                  prefix: "/validasi-aktivitas",
                  controller: [kemahasiswaanAktivitasValidasiAktivitasController],
               },
            ],
         },
         {
            prefix: "/skpi",
            children: [
               {
                  prefix: "/settings-informasi",
                  controller: [kemahasiswaanSkpiSettingsInformasiController],
               },
               {
                  prefix: "/skpi-mahasiswa",
                  controller: [kemahasiswaanSKPISKPIMahasiswaController],
               },
            ],
         },
      ],
   },
   {
      prefix: "/settings",
      children: [
         {
            prefix: "/periode-akademik",
            controller: [settingsPeriodeAkademikController],
         },
         {
            prefix: "/kuesioner",
            children: [
               {
                  prefix: "/kategori",
                  controller: [settingsKuesionerKategoriController],
               },
            ],
         },
         {
            prefix: "/sync",
            children: [
               {
                  prefix: "/sync-status",
                  controller: [settingsSyncJobStatusController],
               },
               {
                  prefix: "/matakuliah",
                  controller: [settingsSyncMatakuliahController],
               },
               {
                  prefix: "/kurikulum-program-studi",
                  controller: [settingsSyncKurikulumProgramStudiController],
               },
               {
                  prefix: "/matakuliah-kurikulum",
                  controller: [settingsSyncMatakuliahKurikulumProgramStudiController],
               },
               {
                  prefix: "/kelas-kuliah",
                  controller: [settingsSyncKelasKuliahController],
               },
               {
                  prefix: "/roster-perkuliahan",
                  controller: [settingsSyncRosterPerkuliahanController],
               },
               {
                  prefix: "/status-semester-mahasiswa",
                  controller: [settingsSyncStatusSemesterMahasiswaController],
               },
               {
                  prefix: "/mahasiswa-lulus-do",
                  controller: [settingsSyncMahasiswaLulusDOController],
               },
               {
                  prefix: "/krs-mahasiswa",
                  controller: [settingsSyncKRSMahasiswaController],
               },
               {
                  prefix: "/nilai-mahasiswa",
                  controller: [settingsSyncNilaiMahasiswaController],
               },
               {
                  prefix: "/matakuliah-kurikulum-prasyarat",
                  controller: [settingsSyncMatakuliahPrasyaratKurikulumController],
               },
            ],
         },
      ],
   },
];
