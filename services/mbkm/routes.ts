import { FastifyInstance, FastifyPluginOptions } from "fastify";
import { userController } from "./auth/controller";
import { aktivitasMbkmController } from "./modules/aktivitas-mbkm/controller";
import { dataPelengkapJenisAktivitasController } from "./modules/data-pelengkap/jenis-aktivitas/controller";
import { dataPelengkapMitraDaftarMitraController } from "./modules/data-pelengkap/mitra/daftar-mitra/controller";
import { dataPelengkapMitraJenisIndustriController } from "./modules/data-pelengkap/mitra/jenis-industri/controller";
import { dataPelengkapMitraJenisMitraController } from "./modules/data-pelengkap/mitra/jenis-mitra/controller";
import { dataPelengkapMitraPosisiPekerjaanController } from "./modules/data-pelengkap/mitra/posisi-pekerjaan/controller";
import { dataPelengkapMitraPosisiPekerjaanMitraController } from "./modules/data-pelengkap/mitra/posisi-pekerjaan-mitra/controller";
import { dataPelengkapMitraUkuranMitraController } from "./modules/data-pelengkap/mitra/ukuran-mitra/controller";
import { dataPelengkapPerguruanTinggiLuarController } from "./modules/data-pelengkap/perguruan-tinggi-luar/controller";
import { dataPelengkapRekomendasiMataKuliahRekomendasiMataKuliahMitraController } from "./modules/data-pelengkap/rekomendasi-mata-kuliah/rekomendasi-mata-kuliah-mitra/controller";
import { dataPelengkapRekomendasiMataKuliahRekomendasiMataKuliahPtController } from "./modules/data-pelengkap/rekomendasi-mata-kuliah/rekomendasi-mata-kuliah-pt/controller";
import { dataPelengkapSyaratUnggahAktivitasController } from "./modules/data-pelengkap/syarat-unggah-aktivitas/controller";
import { penawaranMbkmLowonganController } from "./modules/penawaran-mbkm/lowongan/controller";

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
      prefix: "/aktivitas-mbkm",
      controller: [aktivitasMbkmController],
   },
   {
      prefix: "/data-pelengkap",
      children: [
         {
            prefix: "/jenis-aktivitas",
            controller: [dataPelengkapJenisAktivitasController],
         },
         {
            prefix: "/mitra",
            children: [
               {
                  prefix: "/daftar-mitra",
                  controller: [dataPelengkapMitraDaftarMitraController],
               },
               {
                  prefix: "/jenis-industri",
                  controller: [dataPelengkapMitraJenisIndustriController],
               },
               {
                  prefix: "/jenis-mitra",
                  controller: [dataPelengkapMitraJenisMitraController],
               },
               {
                  prefix: "/posisi-pekerjaan",
                  controller: [dataPelengkapMitraPosisiPekerjaanController],
               },
               {
                  prefix: "/posisi-pekerjaan-mitra",
                  controller: [dataPelengkapMitraPosisiPekerjaanMitraController],
               },
               {
                  prefix: "/ukuran-mitra",
                  controller: [dataPelengkapMitraUkuranMitraController],
               },
            ],
         },
         {
            prefix: "/perguruan-tinggi-luar",
            controller: [dataPelengkapPerguruanTinggiLuarController],
         },
         {
            prefix: "/rekomendasi-mata-kuliah",
            children: [
               {
                  prefix: "/rekomendasi-mata-kuliah-mitra",
                  controller: [dataPelengkapRekomendasiMataKuliahRekomendasiMataKuliahMitraController],
               },
               {
                  prefix: "/rekomendasi-mata-kuliah-pt",
                  controller: [dataPelengkapRekomendasiMataKuliahRekomendasiMataKuliahPtController],
               },
            ],
         },
         {
            prefix: "/syarat-unggah-aktivitas",
            controller: [dataPelengkapSyaratUnggahAktivitasController],
         },
      ],
   },
   {
      prefix: "/penawaran-mbkm",
      children: [
         {
            prefix: "/lowongan",
            controller: [penawaranMbkmLowonganController],
         },
      ],
   },
];
