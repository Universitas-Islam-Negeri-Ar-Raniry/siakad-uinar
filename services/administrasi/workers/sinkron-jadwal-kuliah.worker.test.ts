import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob, type SyncJob } from "../modules/sinkron-data/sync-state";
import { JadwalKuliahSyncRun, pesanSelesai } from "./sinkron-jadwal-kuliah.worker";

const fetchAsli = globalThis.fetch;
const JUMLAH_KELAS = 150;
let mata: { mockRestore: () => void }[];
let permintaan: string[];
let gagal: string | null;

beforeEach(() => {
   mata = [
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "sadd").mockImplementation((async () => 1) as never),
   ];
   permintaan = [];
   gagal = null;
   globalThis.fetch = (async (url: URL) => {
      const jenis = url.pathname.split("/").at(-1);
      const page = Number(url.searchParams.get("page"));
      permintaan.push(`${jenis} ${url.searchParams.get("f-id_periode") ?? "-"} ${page}`);
      if (permintaan.at(-1) === gagal) return new Response("{}", { status: 500 });

      const data =
         jenis === "ruang"
            ? [{ id_ruang: "R1", nama_ruang: "Lab", lokasi_ruang: "", kuota_ruang: "40", is_aktif: "1", is_deleted: "0" }]
            : Array.from({ length: page === 1 ? 100 : JUMLAH_KELAS - 100 }, (_, index) => ({
                 id_kelas: (page - 1) * 100 + index,
                 no_jadwal: 1,
                 kode_mata_kuliah: "MK",
                 nama_kelas: "A",
                 hari: "1",
                 jam_mulai: "07:45",
                 jam_selesai: "10:20",
                 id_ruang: "R1",
                 jenis_jadwal: "K",
                 is_deleted: "0",
              }));
      const last_page = jenis === "ruang" ? 1 : 2;
      return Response.json({
         meta: { total: data.length, current_page: page, per_page: 100, last_page },
         data: data.map((attributes, id) => ({ id: String(id), attributes })),
      });
   }) as unknown as typeof fetch;
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
});

/** Tanggal berupa teks karena plugin Prisma (prisma/prisma.ts) mengubah semua Date hasil query menjadi teks ISO. */
const buatPrisma = (periode = [20261, 20253]) => {
   const ruang: { id: string; kode: string }[] = [];
   const jadwal: { id_kelas_kuliah: string; sesi: number; tanggal: Date; id_ruang_kuliah: string }[] = [];
   const transaksi: unknown[] = [];
   const tabel = {
      $queryRaw: async () => [{ app_key: "key-a", secret_key: "s" }],
      periode: { findMany: async () => periode.map((id_periode) => ({ id_periode })) },
      ruang_kuliah: {
         findMany: async () => ruang,
         createMany: async ({ data }: { data: { kode: string }[] }) => {
            ruang.push(...data.map(({ kode }) => ({ id: `id-${kode}`, kode })));
            return { count: data.length };
         },
      },
      slot_waktu: { findMany: async () => [{ id: "s1", waktu: "1970-01-01T07:45:00.000Z" }] },
      jenis_pertemuan: { findMany: async () => [{ id: "k", nama: "Kuliah" }] },
      kelas_kuliah: {
         findMany: async ({ where }: { where: { id_periode: number } }) =>
            Array.from({ length: JUMLAH_KELAS }, (_, index) => ({
               id: `${where.id_periode}-${index}`,
               id_sevima: String(index),
               tanggal_mulai: "2026-08-31T00:00:00.000Z",
               jumlah_pertemuan: 16,
               kelas_kuliah_dosen_pengajar: [{ id: "d" }],
               kelas_kuliah_jadwal: [],
               _count: { kelas_kuliah_jadwal: 0 },
            })),
      },
      kelas_kuliah_jadwal: {
         deleteMany: async () => ({ count: 0 }),
         createMany: async ({ data }: { data: typeof jadwal }) => jadwal.push(...data),
      },
   };
   const prisma = {
      ...tabel,
      $transaction: async (isi: (tx: unknown) => unknown, opsi: unknown) => {
         transaksi.push(opsi);
         return await isi(tabel);
      },
   };
   return { prisma, ruang, jadwal, transaksi };
};

const jalankan = async (prisma: unknown, job: SyncJob, donePages = new Set<number>()) =>
   await new JadwalKuliahSyncRun(
      prisma as never,
      { warn: () => {}, error: () => {}, info: () => {} } as never,
      new AbortController().signal,
      job,
      donePages,
      { jedaRequestMs: 0, jedaGagalMs: 0 },
   ).run();

test("ruang ditambah lebih dulu, lalu 16 pertemuan tiap kelas disimpan per 100 kelas", async () => {
   const { prisma, ruang, jadwal, transaksi } = buatPrisma([20261]);
   const job = createEmptyJob();
   await jalankan(prisma, job);

   expect(permintaan).toEqual(["ruang - 1", "jadwal 20261 1", "jadwal 20261 2"]);
   expect(ruang).toHaveLength(1);
   expect(jadwal).toHaveLength(JUMLAH_KELAS * 16);
   expect(jadwal[15]).toMatchObject({ sesi: 16, tanggal: new Date("2026-12-14"), id_ruang_kuliah: "id-R1" });
   expect(transaksi).toEqual([{ timeout: 60_000 }, { timeout: 60_000 }]);
   expect(job).toMatchObject({ done_page: 1, total_page: 1, saved_data: JUMLAH_KELAS + 1, tidak_dikenal: ["jam 10:20"] });
});

test("periode yang unduhannya tidak lengkap tidak disimpan dan diulang saat dilanjutkan", async () => {
   const { prisma, jadwal } = buatPrisma();
   const job = createEmptyJob();
   const donePages = new Set<number>();
   gagal = "jadwal 20261 2";
   await jalankan(prisma, job, donePages);
   expect(job.failed_pages).toEqual([20261]);
   expect(jadwal).toHaveLength(JUMLAH_KELAS * 16);

   gagal = null;
   permintaan = [];
   await jalankan(prisma, job, donePages);
   expect(permintaan).toEqual(["ruang - 1", "jadwal 20261 1", "jadwal 20261 2"]);
   expect(job).toMatchObject({ done_page: 2, failed_pages: [] });
});

test("ditolak sebelum memanggil Sevima bila belum ada kelas bertanggal", async () => {
   await expect(jalankan(buatPrisma([]).prisma, createEmptyJob())).rejects.toThrow("Unduh Kelas Kuliah lebih dulu");
   expect(permintaan).toHaveLength(0);
});

test("pesan selesai menyebut data yang belum cocok", () => {
   const job = createEmptyJob();
   expect(pesanSelesai(job)).toBe("Jadwal sudah sesuai Sevima");
   expect(pesanSelesai({ ...job, saved_data: 1200, tidak_dikenal: ["ruang X"] })).toBe(
      "1.200 jadwal kelas dan ruang ditambah atau diperbarui. 1 data belum cocok: ruang X",
   );
});
