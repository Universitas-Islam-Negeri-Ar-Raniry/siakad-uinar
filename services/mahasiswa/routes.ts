import { FastifyInstance, FastifyPluginOptions } from "fastify";
import { userController } from "./auth/controller";
import { jadwalPengumumanController } from "./modules/jadwal/pengumuman/controller";
import { jadwalKalenderAkademikController } from "./modules/jadwal/kalender-akademik/controller";
import { jadwalJadwalMingguIniController } from "./modules/jadwal/jadwal-minggu-ini/controller";
import { jadwalJadwalSemesterController } from "./modules/jadwal/jadwal-semester/controller";
import { akademikKurikulumMahasiswaController } from "./modules/akademik/kurikulum-mahasiswa/controller";
import { akademikRiwayatKrsController } from "./modules/akademik/riwayat-krs/controller";
import { akademikNilaiMahasiswaController } from "./modules/akademik/nilai-mahasiswa/controller";
import { akademikPengisianKrsController } from "./modules/akademik/pengisian-krs/controller";
import { akademikAktivitasDanPrestasiController } from "./modules/akademik/aktivitas-dan-prestasi/controller";
import { tingkatAkhirDaftarProposalController } from "./modules/tingkat-akhir/daftar-proposal/controller";
import { tingkatAkhirDaftarTugasAkhirController } from "./modules/tingkat-akhir/daftar-tugas-akhir/controller";
import { tingkatAkhirSyaratUjianController } from "./modules/tingkat-akhir/daftar-tugas-akhir/syarat-ujian/controller";
import { tingkatAkhirBimbinganController } from "./modules/tingkat-akhir/daftar-tugas-akhir/bimbingan/controller";
import { hasilStudiKartuHasilStudiController } from "./modules/hasil-studi/kartu-hasil-studi/controller";
import { hasilStudiTranskripController } from "./modules/hasil-studi/transkrip/controller";
import { cetakController } from "./modules/cetak/controller";
import { kampusMerdekaAktivitasController } from "./modules/kampus-merdeka/aktivitas/controller";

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
      prefix: "/jadwal",
      children: [
         {
            prefix: "/pengumuman",
            controller: [jadwalPengumumanController],
         },
         {
            prefix: "/kalender-akademik",
            controller: [jadwalKalenderAkademikController],
         },
         {
            prefix: "/jadwal-minggu-ini",
            controller: [jadwalJadwalMingguIniController],
         },
         {
            prefix: "/jadwal-semester",
            controller: [jadwalJadwalSemesterController],
         },
      ],
   },
   {
      prefix: "/akademik",
      children: [
         {
            prefix: "/kurikulum-mahasiswa",
            controller: [akademikKurikulumMahasiswaController],
         },
         {
            prefix: "/riwayat-krs",
            controller: [akademikRiwayatKrsController],
         },
         {
            prefix: "/nilai-mahasiswa",
            controller: [akademikNilaiMahasiswaController],
         },
         {
            prefix: "/pengisian-krs",
            controller: [akademikPengisianKrsController],
         },
         {
            prefix: "/aktivitas-dan-prestasi",
            controller: [akademikAktivitasDanPrestasiController],
         },
      ],
   },
   {
      prefix: "/tingkat-akhir",
      children: [
         {
            prefix: "/daftar-proposal",
            controller: [tingkatAkhirDaftarProposalController],
         },
         {
            prefix: "/daftar-tugas-akhir",
            controller: [tingkatAkhirDaftarTugasAkhirController, tingkatAkhirSyaratUjianController, tingkatAkhirBimbinganController],
         },
      ],
   },
   {
      prefix: "/hasil-studi",
      children: [
         {
            prefix: "/kartu-hasil-studi",
            controller: [hasilStudiKartuHasilStudiController],
         },
         {
            prefix: "/transkrip",
            controller: [hasilStudiTranskripController],
         },
      ],
   },
   {
      prefix: "/cetak",
      controller: [cetakController],
   },
   {
      prefix: "/kampus-merdeka",
      children: [
         {
            prefix: "/aktivitas",
            controller: [kampusMerdekaAktivitasController],
         },
      ],
   },
];
