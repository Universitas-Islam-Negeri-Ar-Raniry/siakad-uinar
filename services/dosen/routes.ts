import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import { userController } from "./auth/controller";
import { jadwalJadwalMingguanController } from "./modules/jadwal/jadwal-mingguan/controller";
import { jadwalJadwalSemesterController } from "./modules/jadwal/jadwal-semester/controller";
import { jadwalKalenderAkademikController } from "./modules/jadwal/kalender-akademik/controller";
import { perkuliahanKelasKuliahController } from "./modules/perkuliahan/kelas-kuliah/controller";
import { perkuliahanMataKuliahController } from "./modules/perkuliahan/mata-kuliah/controller";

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
            prefix: "/kalender-akademik",
            controller: [jadwalKalenderAkademikController],
         },
         {
            prefix: "/jadwal-mingguan",
            controller: [jadwalJadwalMingguanController],
         },
         {
            prefix: "/jadwal-semester",
            controller: [jadwalJadwalSemesterController],
         },
      ],
   },
   {
      prefix: "/perkuliahan",
      children: [
         {
            prefix: "/mata-kuliah",
            controller: [perkuliahanMataKuliahController],
         },
         {
            prefix: "/kelas-kuliah",
            controller: [perkuliahanKelasKuliahController],
         },
      ],
   },
];
