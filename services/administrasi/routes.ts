import { FastifyInstance, FastifyPluginOptions } from "fastify";
import { userController } from "./auth/controller";
import { aplikasiInternalController } from "./modules/aplikasi-internal/controller";
import { berandaController } from "./modules/beranda/controller";
import { penggunaController } from "./modules/pengguna/controller";
import { sinkronDataController } from "./modules/sinkron-data/controller";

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
      controller: [berandaController],
   },
   {
      prefix: "/pengguna",
      controller: [penggunaController],
   },
   {
      prefix: "/aplikasi-internal",
      controller: [aplikasiInternalController],
   },
   {
      prefix: "/sinkron-data",
      controller: [sinkronDataController],
   },
];
