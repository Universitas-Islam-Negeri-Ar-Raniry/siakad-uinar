import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob } from "../modules/sinkron-data/sync-state";
import { pesanSelesai, UniversitasLuarSyncRun } from "./sinkron-universitas-luar.worker";
import { SyncPausedError } from "./sync-runner";

const fetchAsli = globalThis.fetch;
const akunAsli = { username: process.env.FEEDER_USERNAME, password: process.env.FEEDER_PASSWORD };
let mata: { mockRestore: () => void }[];
let diminta: { act: string; order?: string; limit?: number; offset: number }[];

beforeEach(() => {
   diminta = [];
   process.env.FEEDER_USERNAME = "u";
   process.env.FEEDER_PASSWORD = "p";
   mata = [
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "sadd").mockImplementation((async () => 1) as never),
   ];
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
   process.env.FEEDER_USERNAME = akunAsli.username ?? "";
   process.env.FEEDER_PASSWORD = akunAsli.password ?? "";
});

const siapkan = ({ jumlah = "1001" as string | number, mati = false, donePages = new Set<number>(), total_page = 0 } = {}) => {
   globalThis.fetch = (async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as (typeof diminta)[number];
      if (body.act === "GetToken") return Response.json({ error_code: 0, data: { token: "t" } });
      if (body.act === "GetCountPerguruanTinggi") return Response.json({ error_code: 0, data: jumlah });
      diminta.push(body);
      if (mati) return new Response("", { status: 502 });

      return Response.json({
         error_code: 0,
         data: [
            { id_perguruan_tinggi: `pt-${body.offset}`, kode_perguruan_tinggi: "1", nama_perguruan_tinggi: "PT", nama_singkat: null },
            { id_perguruan_tinggi: `kosong-${body.offset}`, kode_perguruan_tinggi: "2", nama_perguruan_tinggi: null, nama_singkat: null },
         ],
      });
   }) as unknown as typeof fetch;

   const prisma = {
      $transaction: (operasi: Promise<unknown>[]) => Promise.all(operasi),
      all_pt: { findMany: async () => [], createMany: async () => ({ count: 1 }) },
   };
   const logger = { warn: () => {}, error: () => {}, info: () => {} };
   const job = { ...createEmptyJob(), total_page };

   return { job, run: new UniversitasLuarSyncRun(prisma as never, logger as never, new AbortController().signal, job, donePages, 0) };
};

test("semua halaman diambil berurutan menurut ID dan yang tanpa nama tidak dihitung", async () => {
   const { job, run } = siapkan();
   await run.run();

   expect(job).toMatchObject({ total_data: 1001, total_page: 3, done_page: 3, saved_data: 3, failed_pages: [] });
   expect(diminta.map((item) => item.offset).toSorted((a, b) => a - b)).toEqual([0, 500, 1000]);
   expect(diminta[0]).toMatchObject({ act: "GetAllPT", order: "id_perguruan_tinggi asc", limit: 500 });
});

test("melanjutkan hanya mengambil halaman yang belum selesai", async () => {
   const { run } = siapkan({ donePages: new Set([1, 3]), total_page: 3 });
   await run.run();

   expect(diminta.map((item) => item.offset)).toEqual([500]);
});

test("jumlah yang tidak sah menghentikan sinkronisasi", async () => {
   const { run } = siapkan({ jumlah: 0 });

   await expect(run.run()).rejects.toThrow("Feeder tidak memberikan jumlah perguruan tinggi");
});

test("Feeder yang mati menjeda sinkronisasi", async () => {
   const { run } = siapkan({ mati: true });

   await expect(run.run()).rejects.toBeInstanceOf(SyncPausedError);
});

test("pesan akhir menyebut yang dilewati hanya bila ada", () => {
   expect(pesanSelesai({ ...createEmptyJob(), total_data: 10_677, saved_data: 10_675 })).toBe(
      "10.675 perguruan tinggi tersinkron, 2 dilewati karena tanpa nama",
   );
   expect(pesanSelesai({ ...createEmptyJob(), total_data: 5, saved_data: 5 })).toBe("5 perguruan tinggi tersinkron");
});
