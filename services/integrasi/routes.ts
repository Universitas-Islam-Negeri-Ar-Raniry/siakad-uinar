import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import { mahasiswaController } from "./modules/mahasiswa/controller";
import { pencarianController } from "./modules/pencarian/controller";
import { referensiController } from "./modules/referensi/controller";
import { rekapController } from "./modules/rekap/controller";

export interface RouteGroup {
   prefix: string;
   children?: RouteGroup[];
   controller?: ((app: FastifyInstance, opts: FastifyPluginOptions) => Promise<void>)[];
}

export const routes: RouteGroup[] = [
   { prefix: "/referensi", controller: [referensiController] },
   { prefix: "/mahasiswa", controller: [mahasiswaController] },
   { prefix: "/rekap", controller: [rekapController] },
   { prefix: "/api/v1/mahasiswa", controller: [pencarianController] },
];
