import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob } from "../modules/sinkron-data/sync-state";
import { KurikulumMahasiswaSyncRun, pesanSelesai } from "./sinkron-kurikulum-mahasiswa.worker";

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

test("daftar mahasiswa dibaca per halaman dan kedua kolom kurikulum diperbarui", async () => {
   const alamat: string[] = [];
   globalThis.fetch = (async (url: URL) => {
      alamat.push(url.toString());
      const page = Number(url.searchParams.get("page"));
      const attributes = { nim: String(page), id_kurikulum: page === 3 ? "2030" : "1999", is_deleted: "0" };
      return Response.json({ meta: { total: 3, current_page: page, per_page: 1, last_page: 3 }, data: [{ attributes }] });
   }) as unknown as typeof fetch;

   const disimpan: unknown[] = [];
   const prisma = {
      $queryRaw: async () => [{ app_key: "key-a", secret_key: "s" }],
      $transaction: async (daftar: Promise<unknown>[]) => await Promise.all(daftar),
      kurikulum_prodi: {
         // Urutan periode menurun: genap dulu, lalu ganjil yang dipakai.
         findMany: async () =>
            ["genap", "ganjil"].map((nama) => ({
               id: `kp-${nama}`,
               id_program_studi: "prodi",
               id_tahun_kurikulum: nama,
               tahun_kurikulum: { tahun: 1999 },
            })),
      },
      riwayat_pendidikan: {
         // NIM 2 tidak ada di SIAKAD.
         findMany: async ({ where }: { where: { nim: { in: string[] } } }) =>
            where.nim.in
               .filter((nim) => nim !== "2")
               .map((nim) => ({
                  id: `r${nim}`,
                  nim,
                  id_prodi: "prodi",
                  id_kurikulum_prodi: null,
                  id_tahun_kurikulum: null,
                  program_studi: { kode: "60201" },
               })),
         updateMany: async (argumen: { where: { id: { in: string[] } } }) => {
            disimpan.push(argumen);
            return { count: argumen.where.id.in.length };
         },
      },
   };
   const logger = { warn: () => {}, error: () => {}, info: () => {} };
   const job = { ...createEmptyJob(), started_by: "admin" };
   await new KurikulumMahasiswaSyncRun(prisma as never, logger as never, new AbortController().signal, job, new Set(), 0).run();

   expect(alamat.toSorted()[0]).toBe("https://api.sevimaplatform.com/siakadcloud/v1/mahasiswa?page=1");
   expect(job).toMatchObject({ done_page: 3, saved_data: 1, failed_pages: [], tidak_dikenal: ["kurikulum 2030 prodi 60201"] });
   expect(disimpan).toMatchObject([
      { where: { id: { in: ["r1"] } }, data: { id_kurikulum_prodi: "kp-ganjil", id_tahun_kurikulum: "ganjil", user_modified: "admin" } },
   ]);
});

test("pesan selesai menyebut kurikulum yang belum ada bila ada", () => {
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 0 })).toBe("Kurikulum mahasiswa sudah sesuai Sevima");
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 1200, tidak_dikenal: ["kurikulum 2030 prodi 1"] })).toBe(
      "Kurikulum 1.200 mahasiswa diperbarui. 1 kurikulum belum ada di SIAKAD, mahasiswanya dilewati: kurikulum 2030 prodi 1",
   );
});
