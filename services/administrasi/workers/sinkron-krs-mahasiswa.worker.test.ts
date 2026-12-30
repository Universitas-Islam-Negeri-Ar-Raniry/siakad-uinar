import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob, type SyncJob } from "../modules/sinkron-data/sync-state";
import { KrsMahasiswaSyncRun, pesanSelesai } from "./sinkron-krs-mahasiswa.worker";

const fetchAsli = globalThis.fetch;
const NIM = Array.from({ length: 150 }, (_, index) => `N${String(index).padStart(3, "0")}`);
const logger = { warn: () => {}, error: () => {}, info: () => {} };
let mata: { mockRestore: () => void }[];
let permintaan: URL[];
let perwalianGagal: boolean;

beforeEach(() => {
   mata = [
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "sadd").mockImplementation((async () => 1) as never),
      spyOn(redis, "del").mockImplementation((async () => 1) as never),
   ];
   permintaan = [];
   perwalianGagal = false;
   globalThis.fetch = (async (url: URL) => {
      permintaan.push(url);
      if (url.searchParams.get("f-id_periode") === "20262") {
         return Response.json({ meta: { total: 0, current_page: 1, per_page: 100, last_page: 1 }, data: [] });
      }
      const meta = { total: 2, current_page: 1, per_page: 100, last_page: 2 };
      if (url.pathname.endsWith("/kelas")) {
         // Halaman 1 berisi seluruh mahasiswa, halaman 2 hanya mahasiswa pertama.
         const page = Number(url.searchParams.get("page"));
         const peserta = (page === 1 ? NIM : NIM.slice(0, 1)).map((nim) => ({ nim }));
         const attributes = { kode_mata_kuliah: "MK", nama_kelas: "A", is_deleted: "0", relation: { peserta } };
         return Response.json({ meta, data: [{ id: page, attributes }] });
      }

      const nim = url.searchParams.get("f-nim-in")!.split(",");
      if (perwalianGagal && nim.includes(NIM[0])) return new Response("{}", { status: 500 });
      const data = nim.map((item) => ({
         id: item,
         attributes: { nim: item, id_periode: "20261", id_status_mahasiswa: "A", is_krs_disetujui: "1", is_deleted: "0" },
      }));
      return Response.json({ meta: { ...meta, last_page: 1 }, data });
   }) as unknown as typeof fetch;
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
});

const buatPrisma = (periode = [20262, 20261]) => {
   const detail: { id_krs: string; id_kelas_kuliah: string; status: string }[] = [];
   const terisi: unknown[] = [];
   const tabel = {
      $queryRaw: async () => [{ app_key: "key-a", secret_key: "s" }],
      periode: { findMany: async () => periode.map((id_periode) => ({ id_periode })) },
      status_mahasiswa: { findMany: async () => [{ id: "A" }] },
      riwayat_pendidikan: {
         findMany: async ({ where }: { where: { nim: { in: string[] } } }) => where.nim.in.map((nim) => ({ id: `r-${nim}`, nim })),
      },
      kelas_kuliah: {
         findMany: async ({ where }: { where: { id_sevima?: unknown } }) =>
            where.id_sevima
               ? [
                    { id: "k1", id_sevima: "1" },
                    { id: "k2", id_sevima: "2" },
                 ]
               : [
                    { id: "k1", terisi: 0 },
                    { id: "k2", terisi: 1 },
                    { id: "k3", terisi: 5 },
                 ],
         updateMany: async (isi: unknown) => terisi.push(isi),
      },
      status_semester: { createMany: async () => ({ count: 0 }) },
      krs: {
         createMany: async () => ({ count: 0 }),
         updateMany: async () => ({ count: 0 }),
         findMany: async ({ where }: { where: { id_riwayat_pendidikan: { in: string[] } } }) =>
            where.id_riwayat_pendidikan.in.map((id) => ({
               id: `krs-${id}`,
               id_riwayat_pendidikan: id,
               status: "DISETUJUI",
               krs_detail: [],
            })),
      },
      krs_detail: {
         createMany: async ({ data }: { data: typeof detail }) => ({ count: detail.push(...data) && data.length }),
         groupBy: async () =>
            ["k1", "k2"].map((id) => ({
               id_kelas_kuliah: id,
               _count: { _all: detail.filter((item) => item.id_kelas_kuliah === id).length },
            })),
      },
   };
   const prisma = {
      ...tabel,
      // Bentuk larik sengaja tidak didukung: batas waktunya hanya 5 detik dan pernah menggagalkan sinkron di produksi.
      $transaction: async (isi: (tx: unknown) => unknown) => await isi(tabel),
   };
   return { prisma, detail, terisi };
};

const jalankan = async (prisma: unknown, job: SyncJob, donePages = new Set<number>()) =>
   await new KrsMahasiswaSyncRun(prisma as never, logger as never, new AbortController().signal, job, donePages, {
      jedaRequestMs: 0,
      jedaGagalMs: 0,
   }).run();

const perwalianDiminta = () => permintaan.filter((url) => url.pathname.endsWith("/perwalian"));

test("KRS disusun dari peserta kelas, perwalian diambil per 100 NIM, dan terisi disamakan", async () => {
   const { prisma, detail, terisi } = buatPrisma();
   const job = createEmptyJob();
   await jalankan(prisma, job);

   expect(job).toMatchObject({ total_page: 2, done_page: 2, saved_data: 151, failed_pages: [], tidak_dikenal: [] });
   expect(perwalianDiminta().map((url) => url.searchParams.get("f-nim-in")!.split(",").length)).toEqual([100, 50]);
   expect(new Set(permintaan.map((url) => url.searchParams.get("f-id_periode")))).toEqual(new Set(["20262", "20261"]));
   expect(detail.filter((item) => item.id_krs === "krs-r-N000").map((item) => item.id_kelas_kuliah)).toEqual(["k1", "k2"]);
   // k2 sudah sesuai dan k3 tidak ada di Sevima, jadi hanya k1 yang diubah.
   expect(terisi).toEqual([{ where: { id: { in: ["k1"] } }, data: { terisi: 150 } }]);
});

test("periode yang gagal dicatat, lalu hanya periode itu yang diulang saat dilanjutkan", async () => {
   const { prisma, detail } = buatPrisma();
   const job = createEmptyJob();
   const donePages = new Set<number>();
   perwalianGagal = true;
   await jalankan(prisma, job, donePages);
   expect(job.failed_pages).toEqual([20261]);
   expect([...donePages]).toEqual([20262]);

   perwalianGagal = false;
   permintaan = [];
   await jalankan(prisma, job, donePages);
   expect(job).toMatchObject({ done_page: 2, failed_pages: [] });
   expect(permintaan.every((url) => url.searchParams.get("f-id_periode") === "20261")).toBe(true);
   expect(new Set(detail.map((item) => `${item.id_krs}:${item.id_kelas_kuliah}`)).size).toBe(151);
});

test("ditolak sebelum memanggil Sevima bila belum ada kelas", async () => {
   await expect(jalankan(buatPrisma([]).prisma, createEmptyJob())).rejects.toThrow("Unduh Kelas Kuliah lebih dulu");
   expect(permintaan).toHaveLength(0);
});

test("pesan selesai menyebut data yang dilewati", () => {
   const job = createEmptyJob();
   expect(pesanSelesai(job)).toBe("KRS sudah sesuai Sevima");
   expect(pesanSelesai({ ...job, saved_data: 1200, tidak_dikenal: ["NIM X"] })).toBe(
      "1.200 mata kuliah KRS ditambah atau disetujui. 1 data belum ada dan dilewati: NIM X",
   );
});
