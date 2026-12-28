import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { lengkapiReferensiLama } from "../../lib/referensi-lama";
import { redis } from "../helpers/redis/redis";
import { DAFTAR_REFERENSI } from "../modules/sinkron-data/referensi";
import { createEmptyJob, daftarSinkronReferensi } from "../modules/sinkron-data/sync-state";
import { pesanSelesai as pesanProdi, ProdiLuarSyncRun } from "./sinkron-prodi-luar.worker";
import { pesanSelesai as pesanReferensi, ReferensiSyncRun } from "./sinkron-referensi.worker";

type Permintaan = { act: string; order?: string; limit: number; offset: number };

const fetchAsli = globalThis.fetch;
const akunAsli = { username: process.env.FEEDER_USERNAME, password: process.env.FEEDER_PASSWORD };
let mata: { mockRestore: () => void }[];
let diminta: Permintaan[];

beforeEach(() => {
   diminta = [];
   process.env.FEEDER_USERNAME = "u";
   process.env.FEEDER_PASSWORD = "p";
   mata = [
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "sadd").mockImplementation((async () => 1) as never),
   ];
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
   process.env.FEEDER_USERNAME = akunAsli.username ?? "";
   process.env.FEEDER_PASSWORD = akunAsli.password ?? "";
});

const tiruFeeder = (jawab: (body: Permintaan) => unknown[] | null) => {
   globalThis.fetch = (async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as Permintaan;
      if (body.act === "GetToken") return Response.json({ error_code: 0, data: { token: "t" } });
      diminta.push(body);
      const data = jawab(body);

      return data ? Response.json({ error_code: 0, data }) : new Response("", { status: 502 });
   }) as unknown as typeof fetch;
};

const model = { findMany: async () => [], createMany: async () => ({ count: 1 }), update: async () => ({}) };
const prisma = new Proxy(
   { $transaction: (operasi: Promise<unknown>[]) => Promise.all(operasi), $queryRaw: async () => [] } as Record<string, unknown>,
   { get: (asal, nama: string) => asal[nama] ?? model },
);
const logger = { warn: () => {}, error: () => {}, info: () => {} };
const argumen = (job: ReturnType<typeof createEmptyJob>, donePages = new Set<number>()) =>
   [prisma as never, logger as never, new AbortController().signal, job, donePages, 0] as const;

const satuBaris = ({ act }: Permintaan) => {
   if (act === "GetWilayah")
      return [{ id_wilayah: "ID", nama_wilayah: "Indonesia", id_level_wilayah: 0, id_negara: "ID", id_induk_wilayah: null }];
   const sumber = DAFTAR_REFERENSI.find((item) => item.act === act);

   return sumber ? [{ [sumber.id]: "1", [sumber.nama]: "Isi" }] : [];
};

const jalankanReferensi = async (tabel: string) => {
   const item = daftarSinkronReferensi.find(({ sumber }) => sumber.tabel === tabel);
   if (!item) throw new Error(`${tabel} tidak terdaftar`);
   const job = createEmptyJob();
   await new ReferensiSyncRun(item, ...argumen(job)).run();

   return job;
};

test("setiap tabel punya status dan antrean sendiri", () => {
   expect(daftarSinkronReferensi).toHaveLength(18);
   expect(new Set(daftarSinkronReferensi.map(({ state }) => state.queue)).size).toBe(18);
   expect(new Set(daftarSinkronReferensi.map(({ path }) => path)).size).toBe(18);
});

test.each(daftarSinkronReferensi.map(({ sumber }) => [sumber.tabel, sumber.act]))(
   "%s hanya mengambil datanya sendiri",
   async (tabel, act) => {
      tiruFeeder(satuBaris);
      const job = await jalankanReferensi(tabel);

      // Feeder tiruan mengirim ID 1, jadi kode lama 1 tidak ditambahkan lagi.
      const kodeLama = lengkapiReferensiLama(tabel, [{ id: 1, nama: "Isi" }]).length - 1;
      expect(job).toMatchObject({ total_page: 1, done_page: 1, total_data: 1, saved_data: 1 + kodeLama, failed_pages: [] });
      expect(diminta.map((item) => item.act)).toEqual([act]);
   },
);

test.each([
   ["Feeder bermasalah", () => null],
   ["data kosong", () => []],
])("tabel gagal bila %s", async (_nama, jawab) => {
   tiruFeeder(jawab);

   expect(await jalankanReferensi("agama")).toMatchObject({ done_page: 0, failed_pages: [1] });
});

const isiProdi =
   (jumlah: number) =>
   ({ limit, offset }: Permintaan) =>
      Array.from({ length: Math.max(0, Math.min(limit, jumlah - offset)) }, (_, i) => ({
         id_prodi: `prodi-${offset + i}`,
         id_perguruan_tinggi: "pt",
         nama_program_studi: "Prodi",
      }));

test.each([1, 1000, 2501])("jumlah prodi luar dihitung tepat: %d", async (jumlah) => {
   tiruFeeder(isiProdi(jumlah));
   const job = createEmptyJob();
   await new ProdiLuarSyncRun(...argumen(job)).run();

   expect(job).toMatchObject({ total_data: jumlah, saved_data: jumlah, total_page: Math.ceil(jumlah / 1000), failed_pages: [] });
});

test("prodi luar yang dilanjutkan tidak dihitung ulang", async () => {
   tiruFeeder(isiProdi(2501));
   await new ProdiLuarSyncRun(...argumen({ ...createEmptyJob(), total_page: 3 }, new Set([1, 3]))).run();

   expect(diminta).toMatchObject([{ act: "GetAllProdi", order: "id_prodi asc", limit: 1000, offset: 1000 }]);
});

test("prodi luar yang kosong menghentikan sinkronisasi", async () => {
   tiruFeeder(() => []);

   await expect(new ProdiLuarSyncRun(...argumen(createEmptyJob())).run()).rejects.toThrow("Feeder tidak memberikan data program studi");
});

test("pesan akhir", () => {
   expect(pesanReferensi({ ...createEmptyJob(), saved_data: 0 })).toBe("Semua data sudah sama dengan Feeder");
   expect(pesanReferensi({ ...createEmptyJob(), total_data: 1200, saved_data: 3 })).toBe("Dari 1.200 data di Feeder");
   expect(pesanProdi({ ...createEmptyJob(), total_data: 51_510, saved_data: 51_509 })).toBe(
      "51.509 program studi tersinkron, 1 dilewati karena datanya tidak lengkap",
   );
});
