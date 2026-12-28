import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob } from "../modules/sinkron-data/sync-state";
import { pesanSelesai, StatusSemesterSyncRun } from "./sinkron-status-semester.worker";
import { SyncPausedError } from "./sync-runner";

type Baris = Record<string, unknown> & { id: string; id_riwayat_pendidikan: string; id_semester: number };

const fetchAsli = globalThis.fetch;
let mata: { mockRestore: () => void }[];
let diminta: string[];

beforeEach(() => {
   diminta = [];
   mata = [
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "sadd").mockImplementation((async () => 1) as never),
   ];
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
});

const attributes = {
   id_periode: "20253",
   id_status_mahasiswa: "A",
   semester_mahasiswa: "6",
   ips: "3.78",
   ipk: "3.76",
   ipk_lulus: "3.76",
   sks_semester: "6",
   sks_total: "135",
   sks_lulus: "135",
   is_deleted: "0",
};
const nilaiSama = {
   id_status_mahasiswa: "A",
   semester: 6,
   ips: 3.78,
   ipk: 3.76,
   ipk_lulus: 3.76,
   sks_semester: 6,
   total_sks: 135,
   total_sks_lulus: 135,
};

/** `status` adalah kode HTTP per NIM; mahasiswa ke-n ber-id "rp-n" dan ber-NIM "n". */
const siapkan = ({ jumlah = 3, tabel = [] as Baris[], status = {} as Record<string, number>, donePages = new Set<number>() } = {}) => {
   globalThis.fetch = (async (url: URL) => {
      diminta.push(url.href);
      const nim = url.pathname.split("/").at(-2) as string;
      if (status[nim]) return new Response("gagal", { status: status[nim] });

      return Response.json({ meta: { total: 1, current_page: 1, per_page: 100, last_page: 1 }, data: [{ attributes }] });
   }) as unknown as typeof fetch;

   const riwayat = Array.from({ length: jumlah }, (_, i) => ({ id: `rp-${i + 1}`, nim: String(i + 1) }));
   const prisma = {
      $queryRaw: async () => [{ app_key: "key-a", secret_key: "s" }],
      $transaction: (operasi: Promise<unknown>[]) => Promise.all(operasi),
      periode: { findMany: async () => [{ id_periode: 20253 }] },
      status_mahasiswa: { findMany: async () => [{ id: "A" }] },
      riwayat_pendidikan: {
         count: async () => jumlah,
         findMany: async ({ skip, take }: { skip: number; take: number }) => riwayat.slice(skip, skip + take),
      },
      status_semester: {
         findMany: async ({ where }: { where: { id_riwayat_pendidikan: { in: string[] } } }) =>
            tabel.filter((item) => where.id_riwayat_pendidikan.in.includes(item.id_riwayat_pendidikan)),
         createMany: async ({ data }: { data: Omit<Baris, "id">[] }) => {
            tabel.push(...data.map((item) => ({ ...item, id: `baru-${String(item.id_riwayat_pendidikan)}` }) as Baris));
            return { count: data.length };
         },
         update: async ({ where, data }: { where: { id: string }; data: object }) =>
            Object.assign(tabel.find((item) => item.id === where.id) as Baris, data),
      },
   };
   const logger = { warn: () => {}, error: () => {}, info: () => {} };
   const job = { ...createEmptyJob(), started_by: "admin" };
   const run = new StatusSemesterSyncRun(prisma as never, logger as never, new AbortController().signal, job, donePages, {
      jedaRequestMs: 0,
      jedaGagalMs: 0,
   });

   return { job, run, tabel };
};

test("baris baru ditambah, yang berbeda ditimpa, yang sama tidak ditulis ulang", async () => {
   const { job, run, tabel } = siapkan({
      tabel: [
         { id: "beda", id_riwayat_pendidikan: "rp-1", id_semester: 20253, ...nilaiSama, ips: 0, biaya_kuliah_smt: 500, id_pembiayaan: 3 },
         { id: "sama", id_riwayat_pendidikan: "rp-2", id_semester: 20253, ...nilaiSama },
      ],
   });
   await run.run();

   expect(diminta.toSorted()[0]).toBe("https://api.sevimaplatform.com/siakadcloud/v1/mahasiswa/1/perwalian");
   expect(job).toMatchObject({ total_data: 3, total_page: 1, done_page: 1, saved_data: 2, failed_pages: [] });
   expect(tabel[0]).toMatchObject({ ...nilaiSama, biaya_kuliah_smt: 500, id_pembiayaan: 3, user_modified: "admin" });
   expect(tabel[1]).not.toHaveProperty("update_at");
   expect(tabel[2]).toMatchObject({ id_riwayat_pendidikan: "rp-3", ...nilaiSama, biaya_kuliah_smt: 0, id_pembiayaan: 1 });
});

test("NIM yang tidak ada di Sevima dilewati tanpa menggagalkan halaman", async () => {
   const { job, run } = siapkan({ status: { "2": 404 } });
   await run.run();

   expect(diminta).toHaveLength(3);
   expect(job).toMatchObject({ done_page: 1, saved_data: 2, failed_pages: [] });
});

test("NIM yang gagal menandai halaman gagal, mahasiswa lain tetap tersimpan", async () => {
   const { job, run, tabel } = siapkan({ status: { "2": 500 } });
   await run.run();

   expect(job).toMatchObject({ done_page: 0, saved_data: 2, failed_pages: [1] });
   expect(tabel).toHaveLength(2);
});

test("melanjutkan hanya mengambil halaman yang belum selesai", async () => {
   const { job, run } = siapkan({ jumlah: 30, donePages: new Set([1]) });
   await run.run();

   expect(diminta).toHaveLength(5);
   expect(job).toMatchObject({ total_page: 2, done_page: 2 });
});

test("Sevima yang mati menjeda sinkronisasi", async () => {
   const status = Object.fromEntries(Array.from({ length: 100 }, (_, i) => [String(i + 1), 500]));

   await expect(siapkan({ jumlah: 100, status }).run.run()).rejects.toBeInstanceOf(SyncPausedError);
   // Halaman keempat tidak sempat diminta: 3 halaman × 25 mahasiswa × 4 percobaan.
   expect(diminta).toHaveLength(300);
});

test("pesan selesai menyebut jumlah dan kode yang tidak dikenal", () => {
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 0 })).toBe("Status semester sudah sesuai Sevima");
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 1200, tidak_dikenal: ["status L"] })).toBe(
      "1.200 status semester ditambah atau diperbarui. 1 kode tidak dikenal dilewati: status L",
   );
});
