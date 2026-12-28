import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob } from "../modules/sinkron-data/sync-state";
import { KurikulumProdiSyncRun, pesanSelesai } from "./sinkron-kurikulum-prodi.worker";

const fetchAsli = globalThis.fetch;
let mata: { mockRestore: () => void }[];
let halamanDiminta: number[];
let waktuRequest: number[];
let disimpan: { id_program_studi: string; id_tahun_kurikulum: string; user_modified: string | null }[];

beforeEach(() => {
   halamanDiminta = [];
   waktuRequest = [];
   disimpan = [];
   mata = [
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "sadd").mockImplementation((async () => 1) as never),
   ];
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
});

/** Halaman 1 dan 3 berisi prodi yang dikenal, halaman 2 berisi prodi yang tidak dikenal. */
const siapkan = ({ donePages = new Set<number>(), total_page = 0, status = {} as Record<string, number>, jedaRequestMs = 0 } = {}) => {
   globalThis.fetch = (async (url: URL, init: RequestInit) => {
      const kode = status[new Headers(init.headers).get("X-App-Key") ?? ""];
      if (kode) return new Response("ditolak", { status: kode });

      const page = Number(url.searchParams.get("page"));
      halamanDiminta.push(page);
      waktuRequest.push(Date.now());
      const attributes = { id_program_studi: page === 2 ? "99999" : "60201", id_kurikulum: "1999", is_deleted: "0" };

      return Response.json({ meta: { total: 3, current_page: page, per_page: 1, last_page: 3 }, data: [{ attributes }] });
   }) as unknown as typeof fetch;

   const prisma = {
      $queryRaw: async () => [
         { app_key: "key-a", secret_key: "s" },
         { app_key: "key-b", secret_key: "s" },
      ],
      program_studi: { findMany: async () => [{ id: "prodi", kode: "60201" }] },
      tahun_kurikulum: {
         findMany: async ({ orderBy }: { orderBy: { id_periode: string } }) => {
            const tahun = [
               { id: "ganjil", tahun: 1999 },
               { id: "genap", tahun: 1999 },
            ];
            return orderBy.id_periode === "desc" ? tahun.toReversed() : tahun;
         },
      },
      kurikulum_prodi: {
         createMany: async ({ data }: { data: typeof disimpan }) => {
            const baru = data.filter((item) => !disimpan.some((lama) => lama.id_program_studi === item.id_program_studi));
            disimpan.push(...baru);
            return { count: baru.length };
         },
      },
   };
   const logger = { warn: () => {}, error: () => {}, info: () => {} };
   const job = { ...createEmptyJob(), total_page, started_by: "admin" };
   const run = new KurikulumProdiSyncRun(prisma as never, logger as never, new AbortController().signal, job, donePages, jedaRequestMs);

   return { job, run };
};

test("semua halaman dibaca dan hanya kurikulum baru yang dihitung", async () => {
   const { job, run } = siapkan();
   await run.run();

   expect(halamanDiminta.toSorted()).toEqual([1, 2, 3]);
   expect(job).toMatchObject({
      total_page: 3,
      total_data: 3,
      done_page: 3,
      saved_data: 1,
      failed_pages: [],
      tidak_dikenal: ["prodi 99999"],
   });
   expect(disimpan).toMatchObject([{ id_program_studi: "prodi", id_tahun_kurikulum: "ganjil", user_modified: "admin" }]);
});

test("melanjutkan hanya mengambil halaman yang belum selesai dan menyimpan catatan kode", async () => {
   const { job, run } = siapkan({ donePages: new Set([1, 2]), total_page: 3 });
   job.tidak_dikenal = ["prodi 99999"];
   await run.run();

   expect(halamanDiminta).toEqual([3]);
   expect(job.tidak_dikenal).toEqual(["prodi 99999"]);
});

test("key yang kena rate limit atau ditolak diganti key berikutnya", async () => {
   for (const kode of [429, 401]) {
      const { job, run } = siapkan({ status: { "key-a": kode } });
      await run.run();
      expect(job).toMatchObject({ done_page: 3, key_index: 2 });
   }
});

test("sinkronisasi gagal bila semua key ditolak", async () => {
   await expect(siapkan({ status: { "key-a": 401, "key-b": 403 } }).run.run()).rejects.toThrow("Semua key Sevima");
});

test("dua sinkron yang berjalan bersamaan berbagi jarak antar request", async () => {
   await Promise.all([siapkan({ jedaRequestMs: 30 }).run.run(), siapkan({ jedaRequestMs: 30 }).run.run()]);

   expect(waktuRequest).toHaveLength(6);
   expect(waktuRequest[5] - waktuRequest[0]).toBeGreaterThanOrEqual(140);
});

test("pesan selesai menyebut kode yang tidak dikenal bila ada", () => {
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 0 })).toBe("Tidak ada kurikulum prodi baru");
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 3, tidak_dikenal: ["prodi 1", "tahun 2030"] })).toBe(
      "3 kurikulum prodi baru ditambahkan. 2 kode tidak dikenal dilewati: prodi 1, tahun 2030",
   );
});
