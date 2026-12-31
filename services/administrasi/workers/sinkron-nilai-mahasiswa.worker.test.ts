import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob, type SyncJob } from "../modules/sinkron-data/sync-state";
import { NilaiMahasiswaSyncRun, pesanSelesai } from "./sinkron-nilai-mahasiswa.worker";

const fetchAsli = globalThis.fetch;
const NIM = Array.from({ length: 150 }, (_, index) => `N${String(index).padStart(3, "0")}`);
const logger = { warn: () => {}, error: () => {}, info: () => {} };
let mata: { mockRestore: () => void }[];
let permintaan: URL[];
let periodeGagal: string | null;

beforeEach(() => {
   mata = [
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "sadd").mockImplementation((async () => 1) as never),
   ];
   permintaan = [];
   periodeGagal = null;
   globalThis.fetch = (async (url: URL) => {
      permintaan.push(url);
      if (url.searchParams.get("f-id_periode") === periodeGagal) return new Response("{}", { status: 500 });

      const khs = { id_kelas: 7, sks: "2", nilai_huruf: "A", nilai_angka: "4.00", nilai_numerik: "90", is_pakai: "1", is_lulus: "1" };
      const data = url.searchParams
         .get("f-nim-in")!
         .split(",")
         .map((nim) => ({ id: nim, attributes: { nim, is_deleted: "0", relation: { khs: [khs] } } }));
      return Response.json({ meta: { total: data.length, current_page: 1, per_page: 100, last_page: 1 }, data });
   }) as unknown as typeof fetch;
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
});

const buatPrisma = (periode = [20262, 20261]) => {
   const perintah: { where: { id: { in: string[] } }; data: object }[] = [];
   const tabel = {
      $queryRaw: async () => [{ app_key: "key-a", secret_key: "s" }],
      periode: { findMany: async () => periode.map((id_periode) => ({ id_periode })) },
      krs: {
         findMany: async ({ where }: { where: { id_periode: number; riwayat_pendidikan?: { nim: { in: string[] } } } }) =>
            (where.riwayat_pendidikan?.nim.in ?? NIM).map((nim) => ({
               riwayat_pendidikan: { nim },
               krs_detail: [
                  {
                     id: `${where.id_periode}-${nim}`,
                     // Mahasiswa pertama nilainya diinput dosen di SIAKAD.
                     nilai_detail: nim === NIM[0] ? [{ nilai: 80 }] : null,
                     nilai_angka: null,
                     nilai_huruf: null,
                     nilai_indeks: null,
                     nilai_bobot: null,
                     is_lulus: null,
                     transkrip: "IYA",
                     is_nilai_pemutihan: "TIDAK",
                     kelas_kuliah: { id_sevima: "7" },
                  },
               ],
            })),
      },
      krs_detail: {
         updateMany: async (isi: (typeof perintah)[number]) => ({ count: perintah.push(isi) && isi.where.id.in.length }),
      },
   };
   return { prisma: tabel, perintah };
};

const jalankan = async (prisma: unknown, job: SyncJob, donePages = new Set<number>(), signal = new AbortController().signal) =>
   await new NilaiMahasiswaSyncRun(prisma as never, logger as never, signal, job, donePages, {
      jedaRequestMs: 0,
      jedaGagalMs: 0,
   }).run();

test("nilai diambil per 100 NIM dan nilai yang sama dalam satu periode ditulis dengan satu perintah", async () => {
   const { prisma, perintah } = buatPrisma();
   const job = { ...createEmptyJob(), started_by: "admin" };
   await jalankan(prisma, job);

   expect(job).toMatchObject({ total_page: 2, done_page: 2, saved_data: 298, failed_pages: [], tidak_dikenal: [] });
   expect(permintaan.map((url) => url.searchParams.get("f-nim-in")!.split(",").length)).toEqual([100, 50, 100, 50]);
   expect(perintah.map((item) => item.where.id.in.length)).toEqual([149, 149]);
   expect(perintah[0].data).toMatchObject({ nilai_huruf: "A", nilai_angka: 90, nilai_indeks: 4, nilai_bobot: 8, user_modified: "admin" });
   expect(perintah.flatMap((item) => item.where.id.in)).not.toContain(`20261-${NIM[0]}`);
});

test("periode yang gagal dicatat, lalu hanya periode itu yang diulang saat dilanjutkan", async () => {
   const { prisma } = buatPrisma();
   const job = createEmptyJob();
   const donePages = new Set<number>();
   periodeGagal = "20262";
   await jalankan(prisma, job, donePages);
   expect(job.failed_pages).toEqual([20262]);
   expect([...donePages]).toEqual([20261]);

   periodeGagal = null;
   permintaan = [];
   await jalankan(prisma, job, donePages);
   expect(job).toMatchObject({ done_page: 2, failed_pages: [] });
   expect(permintaan.map((url) => url.searchParams.get("f-id_periode"))).toEqual(["20262", "20262"]);
});

test("dijeda saat menyimpan: yang sudah ditulis dihitung dan periodenya diulang saat dilanjutkan", async () => {
   const { prisma, perintah } = buatPrisma([20262]);
   const asli = globalThis.fetch;
   // Setiap mahasiswa bernilai beda supaya perintahnya banyak.
   globalThis.fetch = (async (url: URL) => {
      const isi = await (await asli(url)).json();
      isi.data.forEach((item: { attributes: { nim: string; relation: { khs: { nilai_numerik: string }[] } } }) => {
         item.attributes.relation.khs = item.attributes.relation.khs.map((khs) => ({
            ...khs,
            nilai_numerik: String(Number(item.attributes.nim.slice(1)) / 2),
         }));
      });
      return Response.json(isi);
   }) as unknown as typeof fetch;
   const henti = new AbortController();
   const tulis = prisma.krs_detail.updateMany;
   prisma.krs_detail.updateMany = async (isi) => {
      if (perintah.length === 9) henti.abort();
      return await tulis(isi);
   };
   const job = createEmptyJob();
   const donePages = new Set<number>();
   await jalankan(prisma, job, donePages, henti.signal);

   expect(perintah.length).toBeGreaterThanOrEqual(10);
   expect(perintah.length).toBeLessThan(20);
   expect(job).toMatchObject({ saved_data: perintah.length, done_page: 0, failed_pages: [] });
   expect(donePages.size).toBe(0);
});

test("ditolak sebelum memanggil Sevima bila belum ada KRS", async () => {
   await expect(jalankan(buatPrisma([]).prisma, createEmptyJob())).rejects.toThrow("Unduh KRS Mahasiswa lebih dulu");
   expect(permintaan).toHaveLength(0);
});

test("pesan selesai menyebut data yang dilewati", () => {
   const job = createEmptyJob();
   expect(pesanSelesai(job)).toBe("Nilai sudah sesuai Sevima");
   expect(pesanSelesai({ ...job, saved_data: 1200, tidak_dikenal: ["KRS kelas X"] })).toBe(
      "1.200 nilai diisi atau diperbarui. 1 data belum ada dan dilewati: KRS kelas X",
   );
});
