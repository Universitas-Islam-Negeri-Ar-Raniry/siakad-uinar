import { expect, test } from "bun:test";
import Fastify from "fastify";
import { keycloakAuthPlugin, type KeycloakUser } from "../../../prisma/keycloak-auth";
import { userController } from "../auth/controller";
import { pasangPemeriksaanAkses } from "./akses";

const NIP = "198001012005011001";

const siapkan = async (role: string | null, username?: string) => {
   const app = Fastify();
   app.decorate("prisma", {
      pengguna: {
         findUnique: async ({ where }: { where: { username: string } }) =>
            role && { username: where.username, role_akses: role, pengguna_module_akses: [] },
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
   const app = await siapkan("dosen");

   expect((await app.inject(`/auth/login/${NIP}`)).statusCode).toBe(401);
});

test.each(["mahasiswa", "operator", "super_admin"])("peran %s ditolak", async (role) => {
   const app = await siapkan(role, NIP);

   expect((await app.inject(`/auth/login/${NIP}`)).statusCode).toBe(403);
});

test("akun yang tidak terdaftar ditolak", async () => {
   const app = await siapkan(null, NIP);

   expect((await app.inject(`/auth/login/${NIP}`)).statusCode).toBe(403);
});

test("dosen menerima data akunnya sendiri", async () => {
   const app = await siapkan("dosen", NIP);
   const respons = await app.inject(`/auth/login/${NIP}`);

   expect(respons.statusCode).toBe(200);
   expect(respons.json()).toEqual({
      success: true,
      data: { username: NIP, role_akses: "dosen", pengguna_module_akses: [] },
   });
});

test("data akun dosen lain tidak bisa dibuka", async () => {
   const app = await siapkan("dosen", NIP);

   expect((await app.inject("/auth/login/197001012000011001")).statusCode).toBe(403);
});
