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
      pengguna_program_studi: { deleteMany: async ({ where }: { where: unknown }) => dihapus.push(where) },
   };
   const app = await siapkan({ $transaction: async (kerja: (klien: typeof tx) => unknown) => kerja(tx) });
   const hasil = await app.inject({
      method: "PUT",
      url: "/pengguna/budi",
      payload: {
         username: "orang-lain",
         role_akses: "super_admin",
         pengguna_module_akses: [
            { id: "akademik", checked: true },
            { id: "pmb", checked: false },
         ],
      },
   });

   expect(hasil.statusCode).toBe(200);
   expect(dihapus).toEqual([{ username: "budi" }, { username: "budi" }]);
   expect(ditambah).toEqual([[{ username: "budi", module_slug: "akademik" }]]);
});

test("daftar pengguna diurutkan menurut username supaya halaman tidak tumpang tindih", async () => {
   let opsi: unknown;
   const app = await siapkan({ pengguna: { findMany: async (args: unknown) => ((opsi = args), []), count: async () => 0 } });
   const hasil = await app.inject({ url: "/pengguna?page=1&limit=10" });

   expect(hasil.statusCode).toBe(200);
   expect(opsi).toEqual({ take: 10, skip: 10, orderBy: { username: "asc" } });
});

const PRODI_A = "11111111-1111-4111-8111-111111111111";
const PRODI_B = "22222222-2222-4222-8222-222222222222";

const siapkanSimpan = async (prodiTersedia = [PRODI_A, PRODI_B]) => {
   const urutan: string[] = [];
   const prodiDitambah: unknown[] = [];
   const catat = (nama: string) => async () => urutan.push(nama);
   const tx = {
      pengguna: { create: catat("pengguna"), update: catat("pengguna"), delete: catat("hapus pengguna") },
      pengguna_module_akses: { deleteMany: catat("hapus modul"), createMany: catat("modul") },
      pengguna_program_studi: {
         deleteMany: catat("hapus prodi"),
         createMany: async ({ data }: { data: unknown }) => (urutan.push("prodi"), prodiDitambah.push(data)),
      },
   };
   const app = await siapkan({
      pengguna: { count: async () => 0 },
      program_studi: {
         count: async ({ where }: { where: { id: { in: string[] } } }) => where.id.in.filter((id) => prodiTersedia.includes(id)).length,
      },
      $transaction: async (kerja: (klien: typeof tx) => unknown) => kerja(tx),
   });

   return { app, urutan, prodiDitambah };
};

const isian = (ubahan: object = {}) => ({
   username: "budi",
   role_akses: "operator",
   pengguna_module_akses: [{ id: "akademik", checked: true }],
   pengguna_program_studi: [PRODI_A],
   ...ubahan,
});

for (const [method, url] of [
   ["POST", "/pengguna"],
   ["PUT", "/pengguna/budi"],
] as const) {
   test(`${method}: prodi operator akademik disimpan tanpa ganda`, async () => {
      const { app, prodiDitambah } = await siapkanSimpan();
      const hasil = await app.inject({ method, url, payload: isian({ pengguna_program_studi: [PRODI_A, PRODI_B, PRODI_A] }) });

      expect(hasil.statusCode).toBe(200);
      expect(prodiDitambah).toHaveLength(1);
      expect(prodiDitambah[0]).toMatchObject([
         { username: "budi", id_program_studi: PRODI_A },
         { username: "budi", id_program_studi: PRODI_B },
      ]);
   });

   test(`${method}: operator akademik tanpa prodi ditolak`, async () => {
      const { app, urutan } = await siapkanSimpan();

      for (const pengguna_program_studi of [[], undefined]) {
         const hasil = await app.inject({ method, url, payload: isian({ pengguna_program_studi }) });

         expect(hasil.statusCode).toBe(400);
         expect(hasil.json().errors).toEqual({ pengguna_program_studi: "Pilih minimal satu program studi" });
      }
      expect(urutan).toEqual([]);
   });

   test(`${method}: prodi yang tidak terdaftar ditolak`, async () => {
      const { app, urutan } = await siapkanSimpan([PRODI_A]);
      const hasil = await app.inject({ method, url, payload: isian({ pengguna_program_studi: [PRODI_A, PRODI_B] }) });

      expect(hasil.statusCode).toBe(400);
      expect(hasil.json().errors).toHaveProperty("pengguna_program_studi");
      expect(urutan).toEqual([]);
   });

   test(`${method}: prodi diabaikan untuk peran atau modul lain`, async () => {
      const { app, prodiDitambah } = await siapkanSimpan();

      for (const ubahan of [{ role_akses: "super_admin" }, { pengguna_module_akses: [{ id: "pmb", checked: true }] }]) {
         const hasil = await app.inject({ method, url, payload: isian(ubahan) });

         expect(hasil.statusCode).toBe(200);
      }
      expect(prodiDitambah).toEqual([]);
   });
}

test("mengubah pengguna mengganti prodi lama", async () => {
   const { app, urutan } = await siapkanSimpan();
   await app.inject({ method: "PUT", url: "/pengguna/budi", payload: isian() });

   expect(urutan.indexOf("hapus prodi")).toBeGreaterThan(-1);
   expect(urutan.indexOf("hapus prodi")).toBeLessThan(urutan.indexOf("prodi"));
});

test("menghapus pengguna menghapus prodinya lebih dulu", async () => {
   const { app, urutan } = await siapkanSimpan();
   const hasil = await app.inject({ method: "DELETE", url: "/pengguna/budi" });

   expect(hasil.statusCode).toBe(200);
   expect(urutan).toEqual(["hapus modul", "hapus prodi", "hapus pengguna"]);
});

test("pilihan prodi dikelompokkan per fakultas dan tidak tertukar dengan username", async () => {
   const fakultas = [{ id: PRODI_B, nama: "Fakultas Uji", program_studi: [{ id: PRODI_A, nama: "Prodi Uji" }] }];
   const app = await siapkan({ fakultas: { findMany: async () => fakultas } });
   const hasil = await app.inject({ url: "/pengguna/opsi/program-studi" });

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json()).toEqual({ success: true, data: fakultas });
});
