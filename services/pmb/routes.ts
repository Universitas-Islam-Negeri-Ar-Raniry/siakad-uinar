import { FastifyInstance, FastifyPluginOptions } from "fastify";
import { userController } from "./auth/controller";
import { referensiPendaftarGelombangController } from "./modules/referensi/pendaftar/gelombang/controller";
import { referensiPendaftarJalurPendaftaranController } from "./modules/referensi/pendaftar/jalur-pendaftaran/controller";
import { referensiPendaftarSistemKuliahController } from "./modules/referensi/pendaftar/sistem-kuliah/controller";
import { referensiPendaftarJenisProgramController } from "./modules/referensi/pendaftar/jenis-program/controller";
import { referensiPendaftarJenisPendaftaranController } from "./modules/referensi/pendaftar/jenis-pendaftaran/controller";
import { referensiSeleksiJenisSeleksiController } from "./modules/referensi/seleksi/jenis-seleksi/controller";
import { referensiSeleksiKomposisiSeleksiController } from "./modules/referensi/seleksi/komposisi-seleksi/controller";
import { referensiSeleksiJenisSyaratController } from "./modules/referensi/seleksi/jenis-syarat/controller";
import { referensiSeleksiSyaratSeleksiController } from "./modules/referensi/seleksi/syarat-seleksi/controller";
import { referensiSeleksiMataPelajaranSeleksiController } from "./modules/referensi/seleksi/mata-pelajaran-seleksi/controller";
import { referensiSeleksiPenilaianRaporController } from "./modules/referensi/seleksi/penilaian-rapor/controller";
import { referensiPendidikanJenisInstitusiController } from "./modules/referensi/pendidikan/jenis-institusi/controller";
import { referensiPendidikanSekolahController } from "./modules/referensi/pendidikan/sekolah/controller";
import { referensiPendidikanPerguruanTinggiController } from "./modules/referensi/pendidikan/perguruan-tinggi/controller";
import { referensiPendidikanProdiPerguruanTinggiController } from "./modules/referensi/pendidikan/prodi-perguruan-tinggi/controller";
import { referensiPendidikanPemetaanJenjangController } from "./modules/referensi/pendidikan/pemetaan-jenjang/controller";
import { referensiWilayahNegaraController } from "./modules/referensi/wilayah/negara/controller";
import { referensiWilayahProvinsiController } from "./modules/referensi/wilayah/provinsi/controller";
import { referensiWilayahKabKotaController } from "./modules/referensi/wilayah/kab-kota/controller";
import { referensiWilayahKecamatanController } from "./modules/referensi/wilayah/kecamatan/controller";
import { referensiBiodataAgamaController } from "./modules/referensi/biodata/agama/controller";
import { referensiBiodataPekerjaanController } from "./modules/referensi/biodata/pekerjaan/controller";
import { referensiBiodataPenghasilanController } from "./modules/referensi/biodata/penghasilan/controller";
import { referensiBiodataJasAlmamaterController } from "./modules/referensi/biodata/jas-almamater/controller";
import { referensiPelengkapRuangController } from "./modules/referensi/pelengkap/ruang/controller";
import { referensiPelengkapPertanyaanKuesionerController } from "./modules/referensi/pelengkap/pertanyaan-kuesioner/controller";
import { referensiJenisDokumenRplController } from "./modules/referensi/jenis-dokumen-rpl/controller";
import { pengaturanPeriodePendaftaranController } from "./modules/pengaturan/periode-pendaftaran/controller";
import { pengaturanProgramStudiController } from "./modules/pengaturan/program-studi/controller";
import { pengaturanSeleksiPendaftaranController } from "./modules/pengaturan/seleksi-pendaftaran/controller";
import { pengaturanSyaratSeleksiController } from "./modules/pengaturan/syarat-seleksi/controller";
import { pengaturanJadwalSeleksiController } from "./modules/pengaturan/jadwal-seleksi/controller";
import { kelulusanGenerateMahasiswaController } from "./modules/kelulusan/generate-mahasiswa/controller";
import { kelulusanRegistrasiUlangController } from "./modules/kelulusan/registrasi-ulang/controller";
import { kelulusanPembatalanNimController } from "./modules/kelulusan/pembatalan-nim/controller";
import { kelulusanRekomendasiProdiController } from "./modules/kelulusan/rekomendasi-prodi/controller";
import { seleksiNilaiSeleksiController } from "./modules/seleksi/nilai-seleksi/controller";
import { seleksiSyaratSeleksiController } from "./modules/seleksi/syarat-seleksi/controller";
import { seleksiPengisianNilaiController } from "./modules/seleksi/pengisian-nilai/controller";
import { seleksiKelengkapanSyaratController } from "./modules/seleksi/kelengkapan-syarat/controller";
import { pendaftarController } from "./modules/pendaftar/controller";
import { oneDayServiceController } from "./modules/one-day-service/controller";
import { dashboardController } from "./modules/dashboard/controller";
import { laporanPendaftarBiodataController } from "./modules/laporan/pendaftar/biodata/controller";
import { publicPeriodeController } from "./modules/public/periode/controller";
import { publicProdiController } from "./modules/public/prodi/controller";
import { publicPengumumanController } from "./modules/public/pengumuman/controller";
import { pengaturanPengumumanPmbController } from "./modules/pengaturan/pengumuman/controller";
import { authPendaftarController } from "./auth/pendaftar/controller";
import { portalPendaftaranController } from "./modules/portal/pendaftaran/controller";
import { AUTH_PENDAFTAR_PREFIX } from "./auth/pendaftar/better-auth";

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
      prefix: "/referensi",
      children: [
         {
            prefix: "/pendaftar",
            children: [
               { prefix: "/gelombang", controller: [referensiPendaftarGelombangController] },
               { prefix: "/jalur-pendaftaran", controller: [referensiPendaftarJalurPendaftaranController] },
               { prefix: "/sistem-kuliah", controller: [referensiPendaftarSistemKuliahController] },
               { prefix: "/jenis-program", controller: [referensiPendaftarJenisProgramController] },
               { prefix: "/jenis-pendaftaran", controller: [referensiPendaftarJenisPendaftaranController] },
            ],
         },
         {
            prefix: "/seleksi",
            children: [
               { prefix: "/jenis-seleksi", controller: [referensiSeleksiJenisSeleksiController] },
               { prefix: "/komposisi-seleksi", controller: [referensiSeleksiKomposisiSeleksiController] },
               { prefix: "/jenis-syarat", controller: [referensiSeleksiJenisSyaratController] },
               { prefix: "/syarat-seleksi", controller: [referensiSeleksiSyaratSeleksiController] },
               { prefix: "/mata-pelajaran", controller: [referensiSeleksiMataPelajaranSeleksiController] },
               { prefix: "/penilaian-rapor", controller: [referensiSeleksiPenilaianRaporController] },
            ],
         },
         {
            prefix: "/pendidikan",
            children: [
               { prefix: "/jenis-institusi", controller: [referensiPendidikanJenisInstitusiController] },
               { prefix: "/sekolah", controller: [referensiPendidikanSekolahController] },
               { prefix: "/perguruan-tinggi", controller: [referensiPendidikanPerguruanTinggiController] },
               { prefix: "/prodi-perguruan-tinggi", controller: [referensiPendidikanProdiPerguruanTinggiController] },
               { prefix: "/pemetaan-jenjang", controller: [referensiPendidikanPemetaanJenjangController] },
            ],
         },
         {
            prefix: "/wilayah",
            children: [
               { prefix: "/negara", controller: [referensiWilayahNegaraController] },
               { prefix: "/provinsi", controller: [referensiWilayahProvinsiController] },
               { prefix: "/kab-kota", controller: [referensiWilayahKabKotaController] },
               { prefix: "/kecamatan", controller: [referensiWilayahKecamatanController] },
            ],
         },
         {
            prefix: "/biodata",
            children: [
               { prefix: "/agama", controller: [referensiBiodataAgamaController] },
               { prefix: "/pekerjaan", controller: [referensiBiodataPekerjaanController] },
               { prefix: "/penghasilan", controller: [referensiBiodataPenghasilanController] },
               { prefix: "/jas-almamater", controller: [referensiBiodataJasAlmamaterController] },
            ],
         },
         {
            prefix: "/pelengkap",
            children: [
               { prefix: "/ruang", controller: [referensiPelengkapRuangController] },
               { prefix: "/pertanyaan-kuesioner", controller: [referensiPelengkapPertanyaanKuesionerController] },
            ],
         },
         { prefix: "/jenis-dokumen-rpl", controller: [referensiJenisDokumenRplController] },
      ],
   },
   {
      prefix: "/pengaturan",
      children: [
         { prefix: "/periode-pendaftaran", controller: [pengaturanPeriodePendaftaranController] },
         { prefix: "/program-studi", controller: [pengaturanProgramStudiController] },
         { prefix: "/seleksi-pendaftaran", controller: [pengaturanSeleksiPendaftaranController] },
         { prefix: "/syarat-seleksi", controller: [pengaturanSyaratSeleksiController] },
         { prefix: "/jadwal-seleksi", controller: [pengaturanJadwalSeleksiController] },
         { prefix: "/pengumuman-pmb", controller: [pengaturanPengumumanPmbController] },
      ],
   },
   {
      prefix: "/seleksi",
      children: [
         { prefix: "/nilai-seleksi", controller: [seleksiNilaiSeleksiController] },
         { prefix: "/syarat-seleksi", controller: [seleksiSyaratSeleksiController] },
         { prefix: "/pengisian-nilai", controller: [seleksiPengisianNilaiController] },
         { prefix: "/kelengkapan-syarat", controller: [seleksiKelengkapanSyaratController] },
      ],
   },
   {
      prefix: "/kelulusan",
      children: [
         { prefix: "/generate-mahasiswa", controller: [kelulusanGenerateMahasiswaController] },
         { prefix: "/registrasi-ulang", controller: [kelulusanRegistrasiUlangController] },
         { prefix: "/pembatalan-nim", controller: [kelulusanPembatalanNimController] },
         { prefix: "/rekomendasi-prodi", controller: [kelulusanRekomendasiProdiController] },
      ],
   },
   {
      prefix: "/pendaftar",
      controller: [pendaftarController],
   },
   {
      prefix: "/one-day-service",
      controller: [oneDayServiceController],
   },
   {
      prefix: "/laporan",
      children: [{ prefix: "/pendaftar", children: [{ prefix: "/biodata", controller: [laporanPendaftarBiodataController] }] }],
   },
   {
      prefix: "/dashboard",
      controller: [dashboardController],
   },
   {
      // Tanpa login: dikecualikan dari hook auth di app.ts lewat PUBLIC_PREFIX.
      prefix: "/public",
      children: [
         { prefix: "/periode", controller: [publicPeriodeController] },
         { prefix: "/prodi", controller: [publicProdiController] },
         { prefix: "/pengumuman", controller: [publicPengumumanController] },
      ],
   },
   {
      // Akun calon mahasiswa (Better Auth); dikecualikan dari hook Keycloak di app.ts.
      prefix: AUTH_PENDAFTAR_PREFIX,
      controller: [authPendaftarController],
   },
   {
      // Formulir calon mahasiswa; dijaga session Better Auth di controller, bukan Keycloak.
      prefix: "/portal",
      children: [{ prefix: "/pendaftaran", controller: [portalPendaftaranController] }],
   },
];
