import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob } from "../modules/sinkron-data/sync-state";
import { pesanSelesai, RiwayatPendidikanSyncRun } from "./sinkron-riwayat-pendidikan.worker";
import { SyncPausedError } from "./sync-runner";

type Permintaan = { act: string; filter?: string; offset: number; limit?: number; order?: string };

const fetchAsli = globalThis.fetch;
let mata: { mockRestore: () => void }[];
let permintaan: Permintaan[];

beforeEach(() => {
   permintaan = [];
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
});

const siapkan = ({ mati = false, dikenal = [] as string[], donePages = new Set<number>(), total_page = 0 } = {}) => {
   globalThis.fetch = (async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as Permintaan;
      if (body.act === "GetToken") return Response.json({ error_code: 0, data: { token: "t" } });
      permintaan.push(body);
      if (body.act === "GetCountRiwayatPendidikanMahasiswa") return Response.json({ error_code: 0, data: "1200" });
      if (mati) return new Response("", { status: 502 });
      if (body.act === "GetBiodataMahasiswa") return Response.json({ error_code: 0, data: [] });

      const id = `m${body.offset}`;
      return Response.json({
         error_code: 0,
         data: [
            {
               id_registrasi_mahasiswa: `r${id}`,
               id_mahasiswa: id,
               nim: id,
               id_prodi: "p",
               id_periode_masuk: "20261",
               id_perguruan_tinggi: "pt",
            },
         ],
      });
   }) as unknown as typeof fetch;

   const mahasiswa = {
      findMany: async ({ where }: { where: { id_mahasiswa: { in: string[] } } }) =>
         where.id_mahasiswa.in.filter((id) => dikenal.includes(id)).map((id_mahasiswa) => ({ id_mahasiswa })),
      createMany: async () => ({ count: 0 }),
   };
   const prisma = {
      mahasiswa,
      program_studi: { findMany: async () => [{ id: "prodi", id_prodi_feeder: "p" }] },
      periode: { findMany: async () => [{ id_periode: 20261 }] },
      $transaction: async (fn: (tx: unknown) => Promise<number>) => fn({ mahasiswa, $executeRaw: async () => 1 }),
   };
   const logger = { warn: () => {}, error: () => {}, info: () => {} };
   const job = { ...createEmptyJob(), total_page };

   return { job, run: new RiwayatPendidikanSyncRun(prisma as never, logger as never, new AbortController().signal, job, donePages, 0) };
};

const untuk = (act: string) => permintaan.filter((item) => item.act === act);
const SEMUA = ["m0", "m500", "m1000"];

test("jumlah halaman mengikuti Feeder dan semua halaman diambil berurutan ID", async () => {
   const { job, run } = siapkan({ dikenal: SEMUA });
   await run.run();

   const halaman = untuk("GetListRiwayatPendidikanMahasiswa");
   expect(job).toMatchObject({ total_page: 3, total_data: 1200, done_page: 3, failed_pages: [] });
   expect(halaman.map((item) => item.offset).toSorted((a, b) => a - b)).toEqual([0, 500, 1000]);
   expect(halaman.every((item) => item.limit === 500 && item.order === "id_registrasi_mahasiswa asc")).toBe(true);
});

test("melanjutkan hanya mengambil halaman yang belum selesai", async () => {
   const { run } = siapkan({ dikenal: SEMUA, donePages: new Set([1, 2]), total_page: 3 });
   await run.run();

   expect(untuk("GetListRiwayatPendidikanMahasiswa").map((item) => item.offset)).toEqual([1000]);
   expect(untuk("GetCountRiwayatPendidikanMahasiswa")).toEqual([]);
});

test("biodata hanya diminta untuk mahasiswa yang belum ada", async () => {
   await siapkan({ dikenal: ["m0", "m1000"] }).run.run();

   expect(untuk("GetBiodataMahasiswa").map((item) => item.filter)).toEqual(["id_mahasiswa in ('m500')"]);
});

test("Feeder yang mati menjeda sinkronisasi", async () => {
   await expect(siapkan({ mati: true }).run.run()).rejects.toBeInstanceOf(SyncPausedError);
});

test("pesan selesai menyebut riwayat yang dilewati bila ada", () => {
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 10, total_data: 10 })).toBe("10 riwayat tersimpan");
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 85_517, total_data: 85_568 })).toBe(
      "85.517 riwayat tersimpan, 51 dilewati (prodi belum terhubung, periode tidak dikenal, atau NIM bermasalah)",
   );
});
