import { expect, test } from "bun:test";
import Fastify from "fastify";
import { berandaController } from "./controller";

test("ringkasan beranda tidak membocorkan hash atau isi key", async () => {
   let pilihanKlien: unknown;
   const perKode = [
      { kode_respons: 200, _count: { _all: 5 } },
      { kode_respons: 399, _count: { _all: 2 } },
      { kode_respons: 400, _count: { _all: 1 } },
      { kode_respons: 499, _count: { _all: 1 } },
      { kode_respons: 500, _count: { _all: 1 } },
   ];
   const app = Fastify();

   app.decorate("prisma", {
      pengguna: { groupBy: async () => [{ role_akses: "super_admin", _count: { _all: 2 } }, { role_akses: "operator", _count: { _all: 3 } }] },
      api_klien: {
         findMany: async (opsi: { select: unknown }) => {
            pilihanKlien = opsi.select;
            return [
               { id: "a", nama: "Perpustakaan", aktif: "IYA", api_kunci: [] },
               { id: "b", nama: "Lama", aktif: "TIDAK", api_kunci: [] },
            ];
         },
      },
      api_log_akses: {
         groupBy: async ({ by }: { by: string[] }) =>
            by[0] === "kode_respons" ? perKode : [{ id_klien: "b", _count: { _all: 7 } }],
      },
      $queryRaw: async () => [],
   } as never);
   await app.register(berandaController, { prefix: "/beranda" });

   const respons = await app.inject({ url: "/beranda" });
   const { data } = respons.json();

   expect(respons.statusCode).toBe(200);
   expect(data.pengguna).toEqual({ total: 5, per_peran: [{ peran: "operator", jumlah: 3 }, { peran: "super_admin", jumlah: 2 }] });
   expect(data.aplikasi).toEqual({ total: 2, aktif: 1 });
   expect(data.permintaan_24_jam).toEqual({ total: 10, ditolak: 2, galat: 1 });
   expect(data.permintaan_harian).toHaveLength(7);
   expect(data.aplikasi_teratas).toEqual([{ id: "b", nama: "Lama", jumlah: 7 }]);
   expect(data.peringatan).toHaveLength(1);
   expect(JSON.stringify(pilihanKlien)).not.toMatch(/hash|terenkripsi/);
});
