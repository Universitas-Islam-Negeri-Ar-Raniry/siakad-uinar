import { beforeEach, expect, test } from "bun:test";
import { randomBytes } from "node:crypto";
import Fastify from "fastify";
import ajvCompilerPlugin from "../../middleware/ajv-compiler";
import { normalizeEmptyString } from "../../middleware/normalizeEmptyString";
import { aplikasiInternalController } from "./controller";

beforeEach(() => {
   process.env.KUNCI_ENKRIPSI_API = randomBytes(32).toString("base64");
});

const ID = "3f0f6a52-0f0e-4a0b-9d38-0d7a3c1f6b11";
const body = { nama: "Perpustakaan", penanggung_jawab: "Unit", izin: ["mahasiswa"], batas_per_menit: 120 };

const siapkan = async (jumlah = 1) => {
   const ubahan: Record<string, unknown>[] = [];
   const app = Fastify();
   await app.register(ajvCompilerPlugin);
   app.decorate("prisma", {
      api_klien: {
         count: async () => 0,
         updateMany: async ({ data }: { data: Record<string, unknown> }) => (ubahan.push(data), { count: jumlah }),
      },
   } as never);
   await app.register(aplikasiInternalController, { prefix: "/aplikasi-internal" });

   return { app, ubahan };
};

test("menyimpan data aplikasi tidak pernah mengubah status aktif", async () => {
   const { app, ubahan } = await siapkan();
   const hasil = await app.inject({ method: "PUT", url: `/aplikasi-internal/${ID}`, payload: { ...body, aktif: "IYA" } });

   expect(hasil.statusCode).toBe(200);
   expect(ubahan).toHaveLength(1);
   expect(ubahan[0]).toMatchObject(body);
   expect(ubahan[0]).not.toHaveProperty("aktif");
});

test("mengubah status hanya menyentuh status, bukan izin", async () => {
   const { app, ubahan } = await siapkan();
   const hasil = await app.inject({ method: "POST", url: `/aplikasi-internal/${ID}/status`, payload: { aktif: "TIDAK" } });

   expect(hasil.statusCode).toBe(200);
   expect(ubahan[0]).toMatchObject({ aktif: "TIDAK" });
   expect(Object.keys(ubahan[0]).sort()).toEqual(["aktif", "update_at", "user_modified"]);
});

test("status aplikasi yang tidak ada menghasilkan 404, nilai asing 400", async () => {
   const { app } = await siapkan(0);

   expect((await app.inject({ method: "POST", url: `/aplikasi-internal/${ID}/status`, payload: { aktif: "TIDAK" } })).statusCode).toBe(404);
   expect((await app.inject({ method: "POST", url: `/aplikasi-internal/${ID}/status`, payload: { aktif: "MUNGKIN" } })).statusCode).toBe(400);
});

const siapkanKunci = async () => {
   const dibuat: Record<string, unknown>[] = [];
   const syaratAktif: unknown[] = [];
   const app = Fastify();
   await app.register(ajvCompilerPlugin);
   app.addHook("preValidation", async (request) => {
      normalizeEmptyString(request.body);
   });
   const tx = {
      $queryRaw: async () => [{ id: ID }],
      api_kunci: {
         count: async ({ where }: { where: unknown }) => (syaratAktif.push(where), 0),
         create: async ({ data }: { data: Record<string, unknown> }) => (dibuat.push(data), { id: ID }),
      },
   };
   app.decorate("prisma", { $transaction: async (kerja: (klien: typeof tx) => unknown) => kerja(tx) } as never);
   await app.register(aplikasiInternalController, { prefix: "/aplikasi-internal" });
   const buat = (payload: object) => app.inject({ method: "POST", url: `/aplikasi-internal/${ID}/kunci`, payload });

   return { buat, dibuat, syaratAktif };
};

test("key tanpa batas waktu disimpan tanpa tanggal dan ikut dihitung sebagai key aktif", async () => {
   const { buat, dibuat, syaratAktif } = await siapkanKunci();
   const hasil = await buat({ tanpa_batas: true });

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json().data.kedaluwarsa_pada).toBeNull();
   expect(dibuat[0].kedaluwarsa_pada).toBeNull();
   expect(syaratAktif[0]).toMatchObject({ OR: [{ kedaluwarsa_pada: null }, { kedaluwarsa_pada: { gt: expect.any(Date) } }] });
});

test("tanggal yang kosong ditolak, bukan dianggap tanpa batas waktu", async () => {
   const { buat, dibuat } = await siapkanKunci();

   for (const payload of [{}, { kedaluwarsa_pada: "" }, { kedaluwarsa_pada: null }, { tanpa_batas: false }]) {
      const hasil = await buat(payload);

      expect(hasil.statusCode).toBe(400);
      expect(Object.keys(hasil.json().errors)).toEqual(["kedaluwarsa_pada"]);
   }

   expect(dibuat).toHaveLength(0);
});

const ID_KUNCI = "7c1d2f0a-5b7e-4a55-8f0e-2b1f1d0c9a11";

/** Satu baris api_kunci tiruan di memori, supaya alur buat, lihat, dan cabut diuji utuh. */
const siapkanLihat = async () => {
   let baris: Record<string, unknown> | null = null;
   const app = Fastify();
   await app.register(ajvCompilerPlugin);
   const api_kunci = {
      count: async ({ where }: { where: Record<string, unknown> }) => (where.id && baris ? 1 : 0),
      create: async ({ data }: { data: Record<string, unknown> }) => (baris = { id: ID_KUNCI, dicabut_pada: null, ...data }),
      findFirst: async ({ where }: { where: Record<string, unknown> }) =>
         baris && where.id === baris.id && where.id_klien === baris.id_klien ? baris : null,
      updateMany: async ({ data }: { data: Record<string, unknown> }) => (Object.assign(baris ?? {}, data), { count: 1 }),
   };
   const prisma = {
      api_kunci,
      api_klien: { findUnique: async () => ({ id: ID, api_kunci: [baris] }) },
      $queryRaw: async () => [{ id: ID }],
      $transaction: async (kerja: (klien: unknown) => unknown) => kerja(prisma),
   };
   app.decorate("prisma", prisma as never);
   await app.register(aplikasiInternalController, { prefix: "/aplikasi-internal" });
   const kirim = (akhir: string, payload: object = {}, id = ID) =>
      app.inject({ method: "POST", url: `/aplikasi-internal/${id}/kunci${akhir}`, payload });

   return { kirim, rinci: () => app.inject({ method: "GET", url: `/aplikasi-internal/${ID}` }), baris: () => baris };
};

test("key bisa dilihat lagi setelah dibuat dan tidak disimpan sebagai teks biasa", async () => {
   const { kirim, baris } = await siapkanLihat();
   const { kunci } = (await kirim("", { tanpa_batas: true })).json().data;
   const hasil = await kirim(`/${ID_KUNCI}/lihat`);

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json().data.kunci).toBe(kunci);
   expect(hasil.headers["cache-control"]).toBe("no-store");
   expect(JSON.stringify(baris())).not.toContain(kunci.split("_").slice(2).join("_"));
});

test("detail aplikasi hanya memberi tahu key bisa dilihat, tanpa isinya", async () => {
   const { kirim, rinci, baris } = await siapkanLihat();
   await kirim("", { tanpa_batas: true });
   const [kunci] = (await rinci()).json().data.api_kunci;

   expect(kunci.bisa_dilihat).toBe(true);
   expect(kunci).not.toHaveProperty("kunci_terenkripsi");

   Object.assign(baris() ?? {}, { kunci_terenkripsi: null });
   expect((await rinci()).json().data.api_kunci[0].bisa_dilihat).toBe(false);
});

test("key yang dicabut, milik aplikasi lain, atau dibuat sebelum fitur ini tidak bisa dilihat", async () => {
   const { kirim, baris } = await siapkanLihat();
   await kirim("", { tanpa_batas: true });

   expect((await kirim(`/${ID_KUNCI}/lihat`, {}, "9f0f6a52-0f0e-4a0b-9d38-0d7a3c1f6b11")).statusCode).toBe(404);
   expect((await kirim(`/${ID_KUNCI}/cabut`)).statusCode).toBe(200);
   expect(baris()?.kunci_terenkripsi).toBeNull();
   expect((await kirim(`/${ID_KUNCI}/lihat`)).statusCode).toBe(404);
});

test("tanpa kunci enkripsi di server, key tidak dibuat dan pesannya jelas", async () => {
   const { kirim, baris } = await siapkanLihat();
   delete process.env.KUNCI_ENKRIPSI_API;
   const hasil = await kirim("", { tanpa_batas: true });

   expect(hasil.statusCode).toBe(503);
   expect(hasil.json().message).toContain("KUNCI_ENKRIPSI_API");
   expect(baris()).toBeNull();
});

test("key yang dienkripsi dengan kunci server lain menghasilkan pesan jelas, bukan isi yang salah", async () => {
   const { kirim } = await siapkanLihat();
   await kirim("", { tanpa_batas: true });
   process.env.KUNCI_ENKRIPSI_API = randomBytes(32).toString("base64");
   const hasil = await kirim(`/${ID_KUNCI}/lihat`);

   expect(hasil.statusCode).toBe(503);
   expect(hasil.json()).not.toHaveProperty("data");
});

test("log akses hanya milik aplikasi itu, terbaru dulu, dan berhalaman", async () => {
   const panggilan: Record<string, unknown>[] = [];
   const syaratHitung: unknown[] = [];
   const baris = {
      id: ID_KUNCI,
      waktu: new Date("2026-12-27T03:00:00.000Z"),
      awalan: "abcd1234",
      endpoint: "/v1/mahasiswa/:nim",
      kode_respons: 200,
      durasi_ms: 12,
      ip: "10.0.0.1",
   };
   const app = Fastify();
   await app.register(ajvCompilerPlugin);
   app.decorate("prisma", {
      api_log_akses: {
         findMany: async (args: Record<string, unknown>) => (panggilan.push(args), [baris]),
         count: async ({ where }: { where: unknown }) => (syaratHitung.push(where), 51),
      },
   } as never);
   await app.register(aplikasiInternalController, { prefix: "/aplikasi-internal" });

   const hasil = await app.inject({ method: "GET", url: `/aplikasi-internal/${ID}/log-akses?limit=25&page=2` });

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json()).toEqual({ success: true, data: [{ ...baris, waktu: "2026-12-27T03:00:00.000Z" }], total: 51 });
   expect(panggilan[0]).toMatchObject({ where: { id_klien: ID }, take: 25, skip: 50, orderBy: [{ waktu: "desc" }, { id: "desc" }] });
   expect(syaratHitung).toEqual([{ id_klien: ID }]);
   expect((await app.inject({ method: "GET", url: "/aplikasi-internal/bukan-uuid/log-akses?limit=25&page=0" })).statusCode).toBe(400);
});
