import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob } from "../modules/sinkron-data/sync-state";
import { MataKuliahKurikulumSyncRun, pesanSelesai } from "./sinkron-mata-kuliah-kurikulum.worker";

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

test("mata kuliah yang sudah ada di SIAKAD ditambahkan ke kurikulum prodi", async () => {
   const alamat = new Set<string>();
   globalThis.fetch = (async (url: URL) => {
      alamat.add(url.pathname);
      const page = Number(url.searchParams.get("page"));
      const attributes = {
         id_program_studi: "60201",
         id_kurikulum: "2025",
         kode_mata_kuliah: `MK${page}`,
         semester: "1",
         is_paket: "0",
         wajib_pilihan: "W",
         is_deleted: "0",
      };
      return Response.json({ meta: { total: 2, current_page: page, per_page: 1, last_page: 2 }, data: [{ id: page, attributes }] });
   }) as unknown as typeof fetch;

   const disimpan: unknown[] = [];
   const prisma = {
      $queryRaw: async () => [{ app_key: "key-a", secret_key: "s" }],
      program_studi: { findMany: async () => [{ id: "prodi", kode: "60201" }] },
      kurikulum_prodi: {
         findMany: async () => [{ id: "kp", id_program_studi: "prodi", id_tahun_kurikulum: "tahun", tahun_kurikulum: { tahun: 2025 } }],
      },
      skala_nilai: { findFirst: async () => ({ id: "nilai-c" }) },
      matakuliah: {
         findMany: async ({ where }: { where: { kode: { in: string[] } } }) =>
            where.kode.in.filter((kode) => kode === "MK1").map((kode) => ({ id: "mk-1", kode })),
      },
      matakuliah_kurikulum: {
         createMany: async ({ data }: { data: unknown[] }) => {
            disimpan.push(...data);
            return { count: data.length };
         },
      },
   };
   const logger = { warn: () => {}, error: () => {}, info: () => {} };
   const job = { ...createEmptyJob(), started_by: "admin" };
   await new MataKuliahKurikulumSyncRun(prisma as never, logger as never, new AbortController().signal, job, new Set(), 0).run();

   expect([...alamat]).toEqual(["/siakadcloud/v1/kurikulum"]);
   expect(job).toMatchObject({ done_page: 2, saved_data: 1, failed_pages: [], tidak_dikenal: ["mata kuliah MK2"] });
   expect(disimpan).toMatchObject([{ id_matakuliah: "mk-1", id_kurikulum_prodi: "kp", nilai_min: "nilai-c", user_modified: "admin" }]);
});

test("pesan selesai menyebut data yang belum ada", () => {
   expect(pesanSelesai(createEmptyJob())).toBe("Tidak ada mata kuliah kurikulum baru");
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 1, tidak_dikenal: ["mata kuliah X"] })).toBe(
      "1 mata kuliah kurikulum baru ditambahkan. 1 data belum ada di SIAKAD dan dilewati: mata kuliah X",
   );
});
