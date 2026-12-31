import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob } from "../modules/sinkron-data/sync-state";
import { pesanSelesai, StatusSemesterSyncRun } from "./sinkron-status-semester.worker";
import { SyncPausedError } from "./sync-runner";

type Baris = Record<string, unknown> & { id: string; id_riwayat_pendidikan: string; id_semester: number };

const fetchAsli = globalThis.fetch;
let mata: { mockRestore: () => void }[];
let diminta: URL[];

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

type Opsi = {
   jumlah?: number;
   periode?: number[];
   /** Jumlah mahasiswa pertama yang punya data di Sevima; periode yang tidak disebut kosong. */
   berdata?: Record<number, number>;
   tabel?: Baris[];
   gagal?: (url: URL) => boolean;
   donePages?: Set<number>;
   masuk?: (urutan: number) => number;
   /** NIP pembimbing di Sevima menurut NIM; yang tidak disebut kosong. */
   pembimbing?: Record<string, string>;
};

/** Mahasiswa ke-n ber-id "rp-n" dan ber-NIM "n". */
const siapkan = ({
   jumlah = 3,
   periode = [20253],
   berdata = { 20253: jumlah },
   tabel = [],
   gagal = () => false,
   donePages = new Set(),
   masuk = () => 20231,
   pembimbing = {},
}: Opsi = {}) => {
   const riwayat = Array.from({ length: jumlah }, (_, i) => ({ id: `rp-${i + 1}`, nim: String(i + 1), id_periode_masuk: masuk(i + 1) }));

   globalThis.fetch = (async (url: URL) => {
      diminta.push(url);
      if (gagal(url)) return new Response("gagal", { status: 500 });

      const id_periode = url.searchParams.get("f-id_periode") as string;
      const semua = riwayat.slice(0, berdata[Number(id_periode)] ?? 0).map((item) => item.nim);
      const nim = url.searchParams.get("f-nim-in")?.split(",");
      const cocok = nim ? semua.filter((item) => nim.includes(item)) : semua;
      return Response.json({
         meta: { total: cocok.length, current_page: 1, per_page: 100, last_page: Math.ceil(cocok.length / 100) },
         data: cocok.slice(0, 100).map((item) => ({
            id: item,
            attributes: { ...attributes, nim: item, id_periode, nip_dosen_pembimbing: pembimbing[item] ?? "" },
         })),
      });
   }) as unknown as typeof fetch;

   // Satu dosen dan satu pembimbing sudah ada: mahasiswa 1 dibimbing dosen "lama".
   const dosen = [{ id: "d-lama", nip: "lama" }];
   const bimbingan = [{ id: "b-d-lama", id_dosen_pembimbing: "d-lama" }];
   const pa = [{ id: "pa-1", id_riwayat_pendidikan: "rp-1", id_periode_bimbingan: "b-d-lama" }];

   const prisma = {
      dosen_pembimbing: {
         findMany: async ({ where }: { where: { nip: { in: string[] } } }) => dosen.filter((item) => where.nip.in.includes(item.nip)),
         createMany: async ({ data }: { data: { nip: string }[] }) => dosen.push(...data.map(({ nip }) => ({ id: `d-${nip}`, nip }))),
      },
      periode_bimbingan: {
         findMany: async ({ where }: { where: { id_dosen_pembimbing: { in: string[] } } }) =>
            bimbingan.filter((item) => where.id_dosen_pembimbing.in.includes(item.id_dosen_pembimbing)),
         createMany: async ({ data }: { data: { id_dosen_pembimbing: string }[] }) =>
            bimbingan.push(...data.map(({ id_dosen_pembimbing }) => ({ id: `b-${id_dosen_pembimbing}`, id_dosen_pembimbing }))),
      },
      pembimbing_akademik: {
         findMany: async ({ where }: { where: { id_riwayat_pendidikan: { in: string[] } } }) =>
            pa
               .filter((item) => where.id_riwayat_pendidikan.in.includes(item.id_riwayat_pendidikan))
               .map((item) => ({
                  ...item,
                  periode_bimbingan: { dosen_pembimbing: { nip: item.id_periode_bimbingan.replace("b-d-", "") } },
               })),
         createMany: async ({ data }: { data: Omit<(typeof pa)[number], "id">[] }) => {
            pa.push(...data.map((item) => ({ ...item, id: `pa-baru-${item.id_riwayat_pendidikan}` })));
            return { count: data.length };
         },
         updateMany: async ({ where, data }: { where: { id: { in: string[] } }; data: object }) => {
            const cocok = pa.filter((item) => where.id.in.includes(item.id));
            cocok.forEach((item) => Object.assign(item, data));
            return { count: cocok.length };
         },
      },
      $queryRaw: async () => [{ app_key: "key-a", secret_key: "s" }],
      periode: { findMany: async () => periode.map((id_periode) => ({ id_periode })) },
      status_mahasiswa: { findMany: async () => [{ id: "A" }] },
      riwayat_pendidikan: { findMany: async () => riwayat },
      status_semester: {
         findMany: async ({ where }: { where: { id_riwayat_pendidikan: { in: string[] }; id_semester: { in: number[] } } }) =>
            tabel.filter(
               (item) =>
                  where.id_riwayat_pendidikan.in.includes(item.id_riwayat_pendidikan) && where.id_semester.in.includes(item.id_semester),
            ),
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

   return { job, run, tabel, donePages, dosen, pa };
};

const nimDiminta = () => diminta.flatMap((url) => url.searchParams.get("f-nim-in")?.split(",") ?? []);

test("baris baru ditambah, yang berbeda ditimpa, yang sama tidak ditulis ulang", async () => {
   const { job, run, tabel } = siapkan({
      tabel: [
         { id: "beda", id_riwayat_pendidikan: "rp-1", id_semester: 20253, ...nilaiSama, ips: 0, biaya_kuliah_smt: 500, id_pembiayaan: 3 },
         { id: "sama", id_riwayat_pendidikan: "rp-2", id_semester: 20253, ...nilaiSama },
      ],
   });
   await run.run();

   expect(diminta.map((url) => url.pathname)).toEqual(Array(2).fill("/siakadcloud/v1/perwalian"));
   expect(nimDiminta()).toEqual(["1", "2", "3"]);
   expect(job).toMatchObject({ total_page: 1, done_page: 1, saved_data: 2, failed_pages: [] });
   expect(tabel[0]).toMatchObject({ ...nilaiSama, biaya_kuliah_smt: 500, id_pembiayaan: 3, user_modified: "admin" });
   expect(tabel[1]).not.toHaveProperty("update_at");
   expect(tabel[2]).toMatchObject({ id_riwayat_pendidikan: "rp-3", ...nilaiSama, biaya_kuliah_smt: 0, id_pembiayaan: 1 });
});

test("pembimbing akademik ditambah atau diganti dari data yang sama, tanpa request tambahan", async () => {
   const { job, run, dosen, pa } = siapkan({ jumlah: 4, pembimbing: { "1": "baru", "2": "baru", "3": "lama" } });
   await run.run();

   expect(diminta).toHaveLength(2);
   expect(dosen.map((item) => item.nip)).toEqual(["lama", "baru"]);
   expect(pa).toMatchObject([
      { id: "pa-1", id_riwayat_pendidikan: "rp-1", id_periode_bimbingan: "b-d-baru", user_modified: "admin" },
      { id_riwayat_pendidikan: "rp-2", id_periode_bimbingan: "b-d-baru" },
      { id_riwayat_pendidikan: "rp-3", id_periode_bimbingan: "b-d-lama" },
   ]);
   expect(job.saved_data).toBe(4 + 3);
});

test("pembimbing yang sama tidak ditulis ulang, dan yang kosong di Sevima dibiarkan", async () => {
   const sama = siapkan({ jumlah: 1, pembimbing: { "1": "lama" } });
   await sama.run.run();
   expect(sama.pa[0]).not.toHaveProperty("update_at");
   expect(sama.job.saved_data).toBe(1);

   const kosong = siapkan({ jumlah: 1 });
   await kosong.run.run();
   expect(kosong.pa).toMatchObject([{ id: "pa-1", id_periode_bimbingan: "b-d-lama" }]);
});

test("periode terbaru lebih dulu dan periode kosong cukup satu request", async () => {
   const { job, run } = siapkan({ periode: [20251, 20261, 20253] });
   await run.run();

   expect(diminta.map((url) => url.searchParams.get("f-id_periode"))).toEqual(["20261", "20253", "20253", "20251"]);
   expect(job).toMatchObject({ total_page: 3, done_page: 3, saved_data: 3 });
});

test("berhenti begitu semua baris Sevima sudah didapat", async () => {
   const { job, run } = siapkan({ jumlah: 1000, berdata: { 20253: 100 } });
   await run.run();

   // Satu request jumlah ditambah kelompok yang telanjur berjalan paralel, bukan sepuluh kelompok.
   expect(diminta.length).toBeLessThanOrEqual(5);
   expect(job).toMatchObject({ done_page: 1, saved_data: 100 });
});

test("mahasiswa yang masuk setelah periode itu tidak diminta", async () => {
   const { run } = siapkan({ masuk: (urutan) => (urutan === 1 ? 20261 : 20231) });
   await run.run();

   expect(nimDiminta()).toEqual(["2", "3"]);
});

test("kelompok yang gagal menandai periode gagal, lalu hanya periode itu yang diulang", async () => {
   let mati = true;
   const { job, run, tabel, donePages } = siapkan({
      jumlah: 150,
      periode: [20253, 20252],
      berdata: { 20253: 150, 20252: 150 },
      gagal: (url) =>
         mati &&
         url.searchParams.get("f-id_periode") === "20253" &&
         (url.searchParams.get("f-nim-in")?.split(",").includes("150") ?? false),
   });
   await run.run();
   expect(job).toMatchObject({ done_page: 1, saved_data: 250, failed_pages: [20253] });

   mati = false;
   diminta = [];
   await run.run();
   expect(new Set(diminta.map((url) => url.searchParams.get("f-id_periode")))).toEqual(new Set(["20253"]));
   expect(job).toMatchObject({ done_page: 2, saved_data: 300, failed_pages: [] });
   expect([...donePages].sort()).toEqual([20252, 20253]);
   expect(tabel).toHaveLength(300);
});

test("progres versi lama yang berupa nomor halaman diabaikan", async () => {
   const { job, run } = siapkan({ donePages: new Set([1, 2, 3]) });
   await run.run();

   expect(job).toMatchObject({ total_page: 1, done_page: 1, saved_data: 3 });
});

test("Sevima yang mati menjeda sinkronisasi", async () => {
   const { run } = siapkan({ periode: [20253, 20252, 20251, 20243], gagal: () => true });

   await expect(run.run()).rejects.toBeInstanceOf(SyncPausedError);
   // Periode keempat tidak sempat diminta: 3 periode × 4 percobaan.
   expect(diminta).toHaveLength(12);
});

test("Sevima yang mati di tengah periode tidak menghabiskan sisa kelompok", async () => {
   const { run } = siapkan({ jumlah: 2000, gagal: (url) => url.searchParams.has("f-nim-in") });

   await expect(run.run()).rejects.toBeInstanceOf(SyncPausedError);
   expect(diminta.length).toBeLessThanOrEqual(1 + 7 * 4);
});

test("pesan selesai menyebut jumlah dan kode yang tidak dikenal", () => {
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 0 })).toBe("Status semester dan pembimbing akademik sudah sesuai Sevima");
   expect(pesanSelesai({ ...createEmptyJob(), saved_data: 1200, tidak_dikenal: ["status L"] })).toBe(
      "1.200 status semester dan pembimbing akademik ditambah atau diperbarui. 1 kode tidak dikenal dilewati: status L",
   );
});
