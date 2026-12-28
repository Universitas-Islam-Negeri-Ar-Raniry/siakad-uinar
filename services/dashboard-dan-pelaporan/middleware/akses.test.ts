import { expect, test } from "bun:test";
import Fastify from "fastify";
import { keycloakAuthPlugin, type KeycloakUser } from "../../../prisma/keycloak-auth";
import { userController } from "../auth/controller";
import { pasangPemeriksaanAkses } from "./akses";

const siapkan = async (modulPengguna: string[], username?: string) => {
   const app = Fastify();
   app.decorate("prisma", {
      pengguna: {
         findUnique: async ({ where }: { where: { username: string } }) => ({
            username: where.username,
            role_akses: "operator",
            pengguna_module_akses: modulPengguna.map((module_slug) => ({ module_slug })),
         }),
      },
      pengguna_module_akses: {
         findFirst: async ({ where }: { where: { username: string; module_slug: { in: string[] } } }) => {
            const module_slug = modulPengguna.find((slug) => where.module_slug.in.includes(slug));
            return where.username === username && module_slug ? { module_slug } : null;
         },
      },
   } as never);
   await app.register(keycloakAuthPlugin);

   // Token asli butuh server Keycloak; hanya verifikasi tokennya yang diganti.
   if (username) {
      app.authenticate = async (request) => {
         request.user = { preferred_username: username } as KeycloakUser;
      };
   }

   pasangPemeriksaanAkses(app);
   await app.register(userController, { prefix: "/auth" });

   return app;
};

test("permintaan tanpa token ditolak", async () => {
   const app = await siapkan(["dashboard-dan-pelaporan"]);
   const respons = await app.inject("/auth/login/budi");

   expect(respons.statusCode).toBe(401);
});

test("pengguna yang hanya punya modul lain ditolak", async () => {
   const app = await siapkan(["akademik", "administrasi"], "budi");
   const respons = await app.inject("/auth/login/budi");

   expect(respons.statusCode).toBe(403);
});

test("pengguna dengan modul dashboard diterima apa pun perannya", async () => {
   const app = await siapkan(["dashboard-dan-pelaporan"], "budi");
   const respons = await app.inject("/auth/login/budi");

   expect(respons.statusCode).toBe(200);
   expect(respons.json()).toEqual({
      success: true,
      data: {
         username: "budi",
         role_akses: "operator",
         pengguna_module_akses: [{ module_slug: "dashboard-dan-pelaporan" }],
      },
   });
});

test("data akun orang lain tidak bisa dibuka", async () => {
   const app = await siapkan(["dashboard-dan-pelaporan"], "budi");
   const respons = await app.inject("/auth/login/siti");

   expect(respons.statusCode).toBe(403);
});
