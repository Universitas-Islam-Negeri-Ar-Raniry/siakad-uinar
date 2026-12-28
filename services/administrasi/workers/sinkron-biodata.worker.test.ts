import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob } from "../modules/sinkron-data/sync-state";
import { BiodataSyncRun } from "./sinkron-biodata.worker";
import { SyncPausedError } from "./sync-runner";

const fetchAsli = globalThis.fetch;
let simpanan: Map<string, string>;
let selesai: number[];
let mata: { mockRestore: () => void }[];
let filterDiminta: string[];

const BATAS = ["a", "b", "c", "d", "e"];

beforeEach(() => {
   simpanan = new Map();
   selesai = [];
   filterDiminta = [];
   process.env.FEEDER_USERNAME = "u";
   process.env.FEEDER_PASSWORD = "p";
   mata = [
      spyOn(redis, "get").mockImplementation((async (key: string) => simpanan.get(key) ?? null) as never),
      spyOn(redis, "set").mockImplementation((async (key: string, nilai: string) => (simpanan.set(key, nilai), "OK")) as never),
      spyOn(redis, "sadd").mockImplementation((async (_key: string, page: number) => selesai.push(page)) as never),
   ];
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
});

/** Tiap halaman berisi satu mahasiswa dengan ID sama dengan batas awalnya. */
const siapkan = (gagal: (filter: string) => boolean, donePages = new Set<number>(), total_page = 0) => {
   globalThis.fetch = (async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as { act: string; filter: string };
      if (body.act === "GetToken") return Response.json({ error_code: 0, data: { token: "t" } });
      filterDiminta.push(body.filter);
      return gagal(body.filter) ? new Response("", { status: 502 }) : Response.json({ error_code: 0, data: [{ id_mahasiswa: "x" }] });
   }) as unknown as typeof fetch;

   const prisma = {
      mahasiswa: {
         count: async () => 5,
         findMany: async ({ where }: { where: { id_mahasiswa: { gte: string } } }) => [{ id_mahasiswa: where.id_mahasiswa.gte }],
      },
      $queryRaw: async () => BATAS.map((id) => ({ id })),
      $transaction: async (fn: (tx: unknown) => Promise<number>) => fn({ $executeRaw: async () => 1 }),
   };
   const logger = { warn: () => {}, error: () => {}, info: () => {} };
   const job = { ...createEmptyJob(), total_page };

   return { job, run: new BiodataSyncRun(prisma as never, logger as never, new AbortController().signal, job, donePages, 0) };
};

test("semua halaman diproses dan dicatat", async () => {
   const { job, run } = siapkan(() => false);
   await run.run();

   expect(job).toMatchObject({ total_page: 5, done_page: 5, total_data: 5, saved_data: 5, failed_pages: [] });
   expect(selesai.toSorted()).toEqual([1, 2, 3, 4, 5]);
});

test("satu halaman gagal tidak menghentikan halaman lain", async () => {
   const { job, run } = siapkan((filter) => filter.includes("'b'"));
   await run.run();

   expect(job.failed_pages).toEqual([2]);
   expect(job.done_page).toBe(4);
});

test("melanjutkan hanya mengambil halaman yang belum selesai, dengan batas semula", async () => {
   const { run } = siapkan(() => false, new Set([1, 2, 3, 4]), 5);
   simpanan.set("administrasi:sinkron-data:biodata-mahasiswa:batas-halaman", JSON.stringify(BATAS));
   await run.run();

   expect(filterDiminta).toEqual(["id_mahasiswa in ('e')"]);
});

test("Feeder yang mati menjeda sinkronisasi", async () => {
   const { run } = siapkan(() => true);

   expect(run.run()).rejects.toBeInstanceOf(SyncPausedError);
});
