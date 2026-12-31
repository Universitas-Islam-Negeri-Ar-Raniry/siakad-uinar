import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob, type SyncJob } from "../modules/sinkron-data/sync-state";
import { KelulusanSyncRun, pesanSelesai } from "./sinkron-kelulusan.worker";

const fetchAsli = globalThis.fetch;
let mata: { mockRestore: () => void }[];
let permintaan: string[];
let gagal: string | null;

/** NIM 1 baru, NIM 2 sudah lengkap di SIAKAD, NIM 3 tanpa tanggal keluar, NIM 4 masih aktif, NIM 5 tidak dikenal. */
const peserta = [1, 2, 3, 4, 5].map((nim) => ({
   nim: String(nim),
   nama_periode_yudisium: "Gelombang I",
   id_periode_wisuda: "99999",
   nama_wisuda: "Wisuda I",
   id_status_mahasiswa: nim === 4 ? "A" : "L",
   nomor_sk_yudisium: "SK",
   tanggal_sk_yudisium: "2026-03-31",
   tanggal_keluar: nim === 3 ? null : "2026-03-31",
   nomor_ijazah: `B-${nim}`,
   pin: null,
   ipk_lulusan: "3.50",
   nama_predikat: "Pujian",
   is_deleted: "0",
}));

beforeEach(() => {
   mata = [
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "sadd").mockImplementation((async () => 1) as never),
   ];
   permintaan = [];
   gagal = null;
   globalThis.fetch = (async (url: URL) => {
      const id_periode = url.searchParams.get("f-id_periode_akademik");
      const page = Number(url.searchParams.get("page"));
      permintaan.push(`${id_periode} ${page}`);
      if (permintaan.at(-1) === gagal) return new Response("{}", { status: 500 });

      const data = id_periode === "20252" ? peserta.slice((page - 1) * 3, page * 3) : [];
      return Response.json({
         meta: { total: data.length, current_page: page, per_page: 3, last_page: id_periode === "20252" ? 2 : 1 },
         data: data.map((attributes, id) => ({ id: String(id), attributes })),
      });
   }) as unknown as typeof fetch;
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
});

type Baris = Record<string, unknown> & { id: string; id_riwayat_pendidikan?: unknown };

const buatPrisma = () => {
   const isi: Record<string, Baris[]> = {
      periode_yudisium: [],
      periode_wisuda: [],
      peserta_yudisium: [{ id: "y2", id_riwayat_pendidikan: "m2" }],
      peserta_wisuda: [{ id: "w2", id_riwayat_pendidikan: "m2" }],
      lulus_do: [{ id: "l2", id_riwayat_pendidikan: "m2" }],
   };
   const tabel = (nama: string) => ({
      findMany: async () => isi[nama],
      create: async ({ data }: { data: object }) => {
         const baris = { ...data, id: `${nama}-${isi[nama].length + 1}` };
         isi[nama].push(baris);
         return baris;
      },
      createMany: async ({ data }: { data: object[] }) => {
         isi[nama].push(...data.map((item, index) => ({ ...item, id: `${nama}-${isi[nama].length + index}` })));
         return { count: data.length };
      },
   });
   const milik = (nama: string, id: string) => isi[nama].filter((item) => item.id_riwayat_pendidikan === id);
   const prisma = {
      ...Object.fromEntries(Object.keys(isi).map((nama) => [nama, tabel(nama)])),
      $queryRaw: async () => [{ app_key: "key-a", secret_key: "s" }],
      periode: { findMany: async () => [{ id_periode: 20261 }, { id_periode: 20252 }] },
      predikat_kelulusan: { findMany: async () => [{ id: "p", id_kurikulum_prodi: "k", nama_id: "Pujian" }] },
      riwayat_pendidikan: {
         findMany: async ({ where }: { where: { nim: { in: string[] } } }) =>
            where.nim.in
               .filter((nim) => nim !== "5")
               .map((nim) => ({
                  id: `m${nim}`,
                  nim,
                  id_prodi: "prodi",
                  id_kurikulum_prodi: "k",
                  lulus_do: milik("lulus_do", `m${nim}`)[0] ?? null,
                  peserta_yudisium: milik("peserta_yudisium", `m${nim}`)[0] ?? null,
                  peserta_wisuda: milik("peserta_wisuda", `m${nim}`),
               })),
      },
   };
   return { prisma, isi };
};

const jalankan = async (prisma: unknown, job: SyncJob, donePages = new Set<number>()) =>
   await new KelulusanSyncRun(
      prisma as never,
      { warn: () => {}, error: () => {}, info: () => {} } as never,
      new AbortController().signal,
      job,
      donePages,
      { jedaRequestMs: 0, jedaGagalMs: 0 },
   ).run();

test("hanya menambah yang belum ada, dan diulang tidak menulis apa pun", async () => {
   const { prisma, isi } = buatPrisma();
   const job = createEmptyJob();
   await jalankan(prisma, job);

   expect(permintaan).toEqual(["20261 1", "20252 1", "20252 2"]);
   expect(isi.periode_yudisium).toHaveLength(1);
   expect(isi.periode_wisuda).toMatchObject([{ nama: "Wisuda I", id_periode: null }]);
   expect(isi.peserta_yudisium.map((item) => item.id_riwayat_pendidikan)).toEqual(["m2", "m1", "m3"]);
   expect(isi.peserta_yudisium[1]).toMatchObject({ nomor_ijazah_pt: "B-1", id_predikat_kelulusan: "p", ipk: 3.5 });
   expect(isi.peserta_wisuda[1]).toMatchObject({ id_riwayat_pendidikan: "m1", id_peserta_yudisium: isi.peserta_yudisium[1].id });
   expect(isi.lulus_do.map((item) => item.id_riwayat_pendidikan)).toEqual(["m2", "m1"]);
   expect(isi.lulus_do[1]).toMatchObject({ id_jenis_keluar: "1", id_periode_keluar: 20252 });
   expect(job).toMatchObject({ done_page: 2, saved_data: 5, failed_pages: [] });
   expect(job.tidak_dikenal).toEqual(["1 NIM periode 20252 tidak ada di SIAKAD", "1 lulusan periode 20252 belum punya tanggal keluar"]);

   const ulang = createEmptyJob();
   await jalankan(prisma, ulang);
   expect(ulang.saved_data).toBe(0);
   expect([isi.periode_yudisium.length, isi.periode_wisuda.length]).toEqual([1, 1]);
});

test("periode yang unduhannya tidak lengkap tidak disimpan dan diulang saat dilanjutkan", async () => {
   const { prisma, isi } = buatPrisma();
   const job = createEmptyJob();
   const donePages = new Set<number>();
   gagal = "20252 2";
   await jalankan(prisma, job, donePages);
   expect(job.failed_pages).toEqual([20252]);
   expect(isi.peserta_yudisium).toHaveLength(1);

   gagal = null;
   permintaan = [];
   await jalankan(prisma, job, donePages);
   expect(permintaan).toEqual(["20252 1", "20252 2"]);
   expect(job).toMatchObject({ done_page: 2, failed_pages: [], saved_data: 5 });
});

test("pesan selesai menyebut data yang dilewati", () => {
   const job = createEmptyJob();
   expect(pesanSelesai(job)).toBe("Tidak ada data kelulusan baru");
   expect(pesanSelesai({ ...job, saved_data: 1200, tidak_dikenal: ["3 NIM periode 20122 tidak ada di SIAKAD"] })).toBe(
      "1.200 data yudisium, wisuda, dan lulusan ditambahkan. Dilewati: 3 NIM periode 20122 tidak ada di SIAKAD",
   );
});
