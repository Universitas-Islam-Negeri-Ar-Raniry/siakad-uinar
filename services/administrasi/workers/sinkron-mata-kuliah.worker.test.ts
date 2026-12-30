import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob } from "../modules/sinkron-data/sync-state";
import { MataKuliahSyncRun, pesanSelesai } from "./sinkron-mata-kuliah.worker";

const fetchAsli = globalThis.fetch;
let mata: { mockRestore: () => void }[];

beforeEach(() => {
   mata = [
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "sadd").mockImplementation((async () => 1) as never),
   ];
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
});

test("semua halaman dibaca dan hanya kode baru yang dihitung", async () => {
   const alamat: string[] = [];
   globalThis.fetch = (async (url: URL) => {
      alamat.push(url.pathname);
      const page = Number(url.searchParams.get("page"));
      const attributes = {
         id_kurikulum: "2024",
         kode: page === 2 ? "LAMA" : `MK${page}`,
         nama: "Mata Kuliah",
         id_program_studi: page === 3 ? "99999" : "60201",
         sks: "3",
         is_deleted: "0",
      };
      return Response.json({
         meta: { total: 3, current_page: page, per_page: 1, last_page: 3 },
         data: [{ id: `2024-${page}`, attributes }],
      });
   }) as unknown as typeof fetch;

   const disimpan: Record<string, unknown>[] = [];
   const prisma = {
      $queryRaw: async () => [{ app_key: "key-a", secret_key: "s" }],
      program_studi: { findMany: async () => [{ id: "prodi", kode: "60201" }] },
      tahun_kurikulum: { findMany: async () => [{ id: "tahun", tahun: 2024 }] },
      kelompok_matakuliah: { findMany: async () => [] },
      mapping_jenis_matakuliah: { findMany: async () => [] },
      matakuliah: {
         createMany: async ({ data, skipDuplicates }: { data: Record<string, unknown>[]; skipDuplicates: boolean }) => {
            const baru = data.filter((item) => !skipDuplicates || item.kode !== "LAMA");
            disimpan.push(...baru);
            return { count: baru.length };
         },
      },
   };
   const logger = { warn: () => {}, error: () => {}, info: () => {} };
   const job = { ...createEmptyJob(), started_by: "admin" };
   await new MataKuliahSyncRun(prisma as never, logger as never, new AbortController().signal, job, new Set(), 0).run();

   expect(new Set(alamat)).toEqual(new Set(["/siakadcloud/v1/mata-kuliah"]));
   expect(job).toMatchObject({ done_page: 3, saved_data: 1, failed_pages: [], tidak_dikenal: ["prodi 99999"] });
   expect(disimpan).toMatchObject([{ kode: "MK1", sks: 3, ada_sap: "TIDAK_ADA", user_modified: "admin" }]);
});

test("pesan selesai menyebut kode yang tidak dikenal bila ada", () => {
   expect(pesanSelesai(createEmptyJob())).toBe("Tidak ada mata kuliah baru");
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 1200, tidak_dikenal: ["tahun 2030"] })).toBe(
      "1.200 mata kuliah baru ditambahkan. 1 kode tidak dikenal dilewati: tahun 2030",
   );
});
