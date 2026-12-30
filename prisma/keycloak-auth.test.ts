import { expect, test } from "bun:test";
import rateLimit from "@fastify/rate-limit";
import Fastify from "fastify";
import { keycloakAuthPlugin, pasangPemeriksaanAwal, type KeycloakUser } from "./keycloak-auth";

type Opsi = { masuk?: boolean; role?: string; punyaModul?: boolean; batas?: number };

const siapkan = async ({ masuk = true, role = "super_admin", punyaModul = true, batas = 50 }: Opsi = {}) => {
   const app = Fastify();
   let handlerJalan = 0;

   app.decorate("prisma", {
      pengguna: { findUnique: async () => ({ role_akses: role }) },
      pengguna_module_akses: { findFirst: async () => (punyaModul ? { module_slug: "akademik" } : null) },
   } as never);
   await app.register(rateLimit, { max: batas, timeWindow: "1 minute" });
   await app.register(keycloakAuthPlugin);

   // Token asli butuh server Keycloak; hanya verifikasi tokennya yang diganti.
   if (masuk) {
      app.authenticate = async (request) => {
         request.user = { preferred_username: "budi" } as KeycloakUser;
      };
   }

   pasangPemeriksaanAwal(app, app.authenticate, app.requireRoles(["super_admin"]), app.requireModules(["akademik"]));
   app.post(
      "/data",
      { schema: { body: { type: "object", required: ["nama"], properties: { nama: { type: "string" } } } } },
      async (request) => {
         handlerJalan++;
         return { nama: (request.body as { nama: string }).nama };
      },
   );

   return { app, jumlahHandler: () => handlerJalan };
};

const kirim = (app: Awaited<ReturnType<typeof siapkan>>["app"], payload: string) =>
   app.inject({ method: "POST", url: "/data", headers: { "content-type": "application/json" }, payload });

test("tanpa token selalu 401, juga bila isi tidak valid atau JSON rusak", async () => {
   const { app, jumlahHandler } = await siapkan({ masuk: false });

   for (const isi of ["{}", "{", '{"nama":"a"}']) {
      const respons = await kirim(app, isi);
      expect(respons.statusCode).toBe(401);
      expect(respons.json().message).toBe("Token tidak ditemukan");
   }
   expect(jumlahHandler()).toBe(0);
});

test("role atau modul yang kurang ditolak sebelum isi diperiksa", async () => {
   const tanpaRole = await siapkan({ role: "mahasiswa" });
   const tanpaModul = await siapkan({ punyaModul: false });

   expect((await kirim(tanpaRole.app, "{}")).statusCode).toBe(403);
   expect((await kirim(tanpaModul.app, "{}")).statusCode).toBe(403);
});

test("pengguna yang berhak tetap mendapat 400 untuk isi tidak valid dan 200 untuk isi valid", async () => {
   const { app, jumlahHandler } = await siapkan();

   expect((await kirim(app, "{}")).statusCode).toBe(400);
   const respons = await kirim(app, '{"nama":"a"}');
   expect(respons.statusCode).toBe(200);
   expect(respons.json()).toEqual({ nama: "a" });
   expect(jumlahHandler()).toBe(1);
});

test("batas per IP tetap berlaku untuk permintaan tanpa token", async () => {
   const { app } = await siapkan({ masuk: false, batas: 2 });
   const kode = [];

   for (let i = 0; i < 3; i++) kode.push((await kirim(app, "{}")).statusCode);

   expect(kode).toEqual([401, 401, 429]);
});
