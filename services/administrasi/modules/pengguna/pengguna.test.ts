import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import Fastify from "fastify";
import { redis } from "../../helpers/redis/redis";
import ajvCompilerPlugin from "../../middleware/ajv-compiler";
import { penggunaController } from "./controller";

let mata: { mockRestore: () => void }[];

beforeEach(() => {
   mata = [
      spyOn(redis, "get").mockImplementation((async () => null) as never),
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "scanStream").mockImplementation((() => []) as never),
   ];
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
});

const siapkan = async (prisma: object) => {
   const app = Fastify();
   await app.register(ajvCompilerPlugin);
   app.decorate("prisma", prisma as never);
   await app.register(penggunaController, { prefix: "/pengguna" });

   return app;
};

test("mengubah pengguna hanya menyentuh akses milik username di URL", async () => {
   const dihapus: unknown[] = [];
   const ditambah: unknown[] = [];
   const tx = {
      pengguna: { update: async () => ({}) },
      pengguna_module_akses: {
         deleteMany: async ({ where }: { where: unknown }) => dihapus.push(where),
         createMany: async ({ data }: { data: unknown }) => ditambah.push(data),
      },
   };
   const app = await siapkan({ $transaction: async (kerja: (klien: typeof tx) => unknown) => kerja(tx) });
   const hasil = await app.inject({
      method: "PUT",
      url: "/pengguna/budi",
      payload: {
         username: "orang-lain",
         role_akses: "operator",
         pengguna_module_akses: [
            { id: "akademik", checked: true },
            { id: "pmb", checked: false },
         ],
      },
   });

   expect(hasil.statusCode).toBe(200);
   expect(dihapus).toEqual([{ username: "budi" }]);
   expect(ditambah).toEqual([[{ username: "budi", module_slug: "akademik" }]]);
});

test("daftar pengguna diurutkan menurut username supaya halaman tidak tumpang tindih", async () => {
   let opsi: unknown;
   const app = await siapkan({ pengguna: { findMany: async (args: unknown) => ((opsi = args), []), count: async () => 0 } });
   const hasil = await app.inject({ url: "/pengguna?page=1&limit=10" });

   expect(hasil.statusCode).toBe(200);
   expect(opsi).toEqual({ take: 10, skip: 10, orderBy: { username: "asc" } });
});
