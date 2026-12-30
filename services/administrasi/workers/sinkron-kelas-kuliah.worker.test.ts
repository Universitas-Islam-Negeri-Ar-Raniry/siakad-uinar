import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob } from "../modules/sinkron-data/sync-state";
import { KelasKuliahSyncRun, pesanSelesai } from "./sinkron-kelas-kuliah.worker";

const fetchAsli = globalThis.fetch;
let mata: { mockRestore: () => void }[];
let alamat: URL[];
let dosen: unknown[];
let sebaran: unknown[];
let batasTransaksi: (number | undefined)[];

beforeEach(() => {
   alamat = [];
   dosen = [];
   sebaran = [];
   batasTransaksi = [];
   mata = [
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "sadd").mockImplementation((async () => 1) as never),
   ];
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
});

/** Halaman 1 berisi kelas baru, halaman 2 kelas yang sudah ada, halaman 3 kelas yang namanya bentrok. */
const siapkan = () => {
   globalThis.fetch = (async (url: URL) => {
      alamat.push(url);
      const page = Number(url.searchParams.get("page"));
      if (url.searchParams.get("f-id_periode") === "20262") {
         return Response.json({ meta: { total: 0, current_page: 1, per_page: 1, last_page: 1 }, data: [] });
      }
      const attributes = {
         id_periode: "20261",
         id_kurikulum: "2025",
         kode_mata_kuliah: "MK",
         id_program_studi: "60201",
         nama_kelas: "01",
         sistem_kuliah: "Reguler",
         daya_tampung: "35",
         tanggal_mulai: null,
         tanggal_selesai: null,
         is_mbkm: "0",
         is_deleted: "0",
         relation: { "dosen-pengajar": [{ nip: "9", nama: "Dosen" }], peserta: [{ id_program_studi: "60201" }] },
      };
      return Response.json({ meta: { total: 3, current_page: page, per_page: 1, last_page: 3 }, data: [{ id: page, attributes }] });
   }) as unknown as typeof fetch;

   const prisma = {
      $queryRaw: async () => [{ app_key: "key-a", secret_key: "s" }],
      $transaction: async (kerjakan: (tx: unknown) => Promise<unknown>, opsi?: { timeout?: number }) => {
         batasTransaksi.push(opsi?.timeout);
         return await kerjakan(prisma);
      },
      matakuliah_kurikulum: {
         findMany: async () => [
            {
               id_program_studi: "prodi",
               id_matakuliah: "mk",
               id_kurikulum_prodi: "kp",
               program_studi: { kode: "60201" },
               matakuliah: { kode: "MK" },
               kurikulum_prodi: { id_tahun_kurikulum: "tahun", tahun_kurikulum: { tahun: 2025 } },
            },
         ],
      },
      periode: { findMany: async () => [{ id_periode: 20262 }, { id_periode: 20261 }] },
      program_studi: { findMany: async () => [{ id: "prodi", kode: "60201" }] },
      sistem_kuliah: { findMany: async () => [{ id: "reguler", nama: "Reguler" }] },
      metode_pembelajaran: { findFirst: async () => ({ id: "metode" }) },
      kelas_kuliah: {
         findMany: async ({ where }: { where: { id_sevima: { in: string[] } } }) =>
            where.id_sevima.in.filter((id) => id === "2").map((id_sevima) => ({ id_sevima })),
         createManyAndReturn: async ({ data }: { data: { id_sevima: string }[] }) =>
            data.filter((item) => item.id_sevima !== "3").map(({ id_sevima }) => ({ id: `k${id_sevima}`, id_sevima })),
      },
      kelas_kuliah_dosen_pengajar: { createMany: async ({ data }: { data: unknown[] }) => void dosen.push(...data) },
      sebaran_kelas: { createMany: async ({ data }: { data: unknown[] }) => void sebaran.push(...data) },
   };
   const logger = { warn: () => {}, error: () => {}, info: () => {} };
   const job = { ...createEmptyJob(), started_by: "admin" };

   return {
      job,
      run: new KelasKuliahSyncRun(prisma as never, logger as never, new AbortController().signal, job, new Set(), { jedaRequestMs: 0 }),
   };
};

test("hanya kelas baru dari semua periode yang ditambahkan beserta dosen dan sebarannya", async () => {
   const { job, run } = siapkan();
   await run.run();

   expect(alamat).toHaveLength(4);
   expect(alamat.map((url) => url.searchParams.get("f-id_periode"))).toEqual(["20262", "20261", "20261", "20261"]);
   expect(job).toMatchObject({ total_page: 2, done_page: 2, saved_data: 1, failed_pages: [], tidak_dikenal: ["kelas 3 (nama ganda)"] });
   expect(dosen).toMatchObject([{ id_kelas_kuliah: "k1", nip_dosen_pengajar: "9", user_modified: "admin" }]);
   expect(sebaran).toMatchObject([{ id_kelas_kuliah: "k1", id_program_studi: "prodi" }]);
   // Batas bawaan Prisma 5 detik pernah terlampaui di produksi.
   expect(batasTransaksi).toEqual([60_000, 60_000]);
});

test("pesan selesai menyebut data yang belum cocok", () => {
   const job = createEmptyJob();

   expect(pesanSelesai(job)).toBe("Tidak ada kelas baru");
   expect(pesanSelesai({ ...job, saved_data: 1471, tidak_dikenal: ["prodi 1"] })).toBe(
      "1.471 kelas baru ditambahkan. Ada kelas yang dilewati karena 1 data belum cocok: prodi 1",
   );
});
