import { afterEach, expect, spyOn, test } from "bun:test";
import Fastify from "fastify";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { redis } from "../../helpers/redis/redis";
import { sinkronDataController } from "./controller";

const bacaRedis = spyOn(redis, "get");

afterEach(() => bacaRedis.mockReset());

const bukaApp = async () => {
   const app = Fastify();
   await app.register(sinkronDataController, { prefix: "/sinkron-data" });
   return app;
};

test("satu permintaan mengembalikan status semua sinkronisasi", async () => {
   bacaRedis.mockImplementation((async (key: string) =>
      key === "administrasi:sinkron-data:nilai-mahasiswa:job"
         ? JSON.stringify({ status: "processing", done_page: 6, total_page: 58, failed_pages: [3] })
         : null) as never);

   const respons = await (await bukaApp()).inject({ url: "/sinkron-data" });
   const { data } = respons.json();

   expect(respons.statusCode).toBe(200);
   expect(data["/nilai-mahasiswa"]).toMatchObject({ status: "processing", done_page: 6, total_page: 58, failed_pages: [3] });
   expect(data["/referensi/wilayah"].status).toBe("idle");
});

test("setiap kartu di halaman Sinkron Data mendapat status", async () => {
   bacaRedis.mockImplementation((async () => null) as never);
   const config = readFileSync(join(import.meta.dir, "../../../../apps/administrasi/src/pages/sinkron-data/sync-config.ts"), "utf8");
   const kartu = [...config.matchAll(/endpoint: "\/sinkron-data(\/[^"]+)"/g)].map((cocok) => cocok[1]);

   const { data } = (await (await bukaApp()).inject({ url: "/sinkron-data" })).json();

   expect(kartu.length).toBeGreaterThan(0);
   expect(kartu.filter((path) => !(path! in data))).toEqual([]);
});
