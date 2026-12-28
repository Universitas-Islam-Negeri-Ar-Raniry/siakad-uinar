import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import { userController } from "./auth/controller";
import { berandaController } from "./modules/beranda/controller";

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
];
