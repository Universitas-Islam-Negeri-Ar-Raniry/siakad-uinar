import { afterEach, describe, expect, test } from "bun:test";
import type { FastifyInstance } from "fastify";
import { Writable } from "node:stream";
import { buatKunci } from "../lib/api-kunci";
import { buatAplikasi } from "./aplikasi";
import { queryHalaman, responsSatu } from "./common/schema";
import type { RouteGroup } from "./routes";

const NIM = "220101001";
const JAUH = "2099-01-01T00:00:00.000Z";

type Ubahan = { izin?: string[]; batas?: number; aktif?: string; dicabut?: string | null; kedaluwarsa?: string; idKlien?: string };

const buatBaris = (ubahan: Ubahan = {}) => {
   const { kunci, awalan, hash } = buatKunci();

   return {
      kunci,
      baris: {
         id: `id-${awalan}`,
         awalan,
         hash,
         dicabut_pada: ubahan.dicabut ?? null,
         kedaluwarsa_pada: ubahan.kedaluwarsa ?? JAUH,
         api_klien: {
            id: ubahan.idKlien ?? "klien-1",
            nama: "Perpustakaan",
            izin: ubahan.izin ?? ["mahasiswa"],
            batas_per_menit: ubahan.batas ?? 120,
            aktif: ubahan.aktif ?? "IYA",
         },
      },
   };
};

const ruteUji: RouteGroup[] = [
   {
      prefix: "/uji",
      controller: [
         async (fastify) => {
            fastify.get(
               "/:nim",
               {
                  config: { izin: "mahasiswa" },
                  schema: { querystring: queryHalaman, response: { 200: responsSatu({ nim: { type: "string" } }) } },
               },
               async (request) => {
                  const { nim } = request.params as { nim: string };
                  if (nim === "rusak") throw new Error("rahasia internal 220101001");
                  return { success: true, data: { nim, nik: "1111" } };
               },
            );
         },
      ],
   },
];

let app: FastifyInstance | undefined;

const siapkan = async (baris: ReturnType<typeof buatBaris>["baris"][], opsi: { gagalCatat?: boolean; rute?: RouteGroup[] } = {}) => {
   const catatan: Record<string, unknown>[] = [];
   const log: string[] = [];
   const prisma = {
      api_kunci: {
         findUnique: async ({ where }: { where: { awalan: string } }) => baris.find((item) => item.awalan === where.awalan) ?? null,
         updateMany: async () => ({ count: 1 }),
      },
      api_log_akses: {
         create: async ({ data }: { data: Record<string, unknown> }) => {
            if (opsi.gagalCatat) throw new Error("log gagal");
            catatan.push(data);
            return { id: "x" };
         },
      },
   };

   app = await buatAplikasi({
      prisma: prisma as never,
      produksi: true,
      rute: opsi.rute ?? ruteUji,
      logger: {
         level: "info",
         stream: new Writable({
            write(potongan, _enkode, selesai) {
               log.push(String(potongan));
               selesai();
            },
         }),
      },
   });

   const panggil = (url: string, kunci?: string, method: "GET" | "POST" | "HEAD" = "GET") =>
      app!.inject({ method, url, headers: kunci ? { "x-api-key": kunci } : {} });

   return { panggil, catatan, log };
};

afterEach(async () => {
   await app?.close();
   app = undefined;
});

describe("autentikasi", () => {
   test("semua sebab penolakan menghasilkan 401 yang identik", async () => {
      const valid = buatBaris();
      const kedaluwarsa = buatBaris({ kedaluwarsa: "2020-01-01T00:00:00.000Z" });
      const dicabut = buatBaris({ dicabut: "2026-01-01T00:00:00.000Z" });
      const nonaktif = buatBaris({ aktif: "TIDAK" });
      const { panggil } = await siapkan([valid.baris, kedaluwarsa.baris, dicabut.baris, nonaktif.baris]);
      const hashSalah = `${valid.kunci.slice(0, 16)}${buatKunci().kunci.slice(16)}`;

      const hasil = await Promise.all(
         [undefined, "asal", buatKunci().kunci, hashSalah, kedaluwarsa.kunci, dicabut.kunci, nonaktif.kunci].map((kunci) =>
            panggil(`/uji/${NIM}`, kunci),
         ),
      );

      expect(hasil.map((item) => item.statusCode)).toEqual(Array(7).fill(401));
      expect(new Set(hasil.map((item) => item.body)).size).toBe(1);
      expect(hasil[0].json()).toEqual({
         success: false,
         message: "API key tidak valid",
         errors: [{ field: "X-API-Key", message: "API key tidak valid" }],
      });
   });

   test("key valid mendapat data, hanya field yang dideklarasikan", async () => {
      const { kunci, baris } = buatBaris();
      const { panggil } = await siapkan([baris]);
      const hasil = await panggil(`/uji/${NIM}`, kunci);

      expect(hasil.statusCode).toBe(200);
      expect(hasil.json()).toEqual({ success: true, data: { nim: NIM } });
   });

   test("tanpa izin yang sesuai ditolak 403", async () => {
      const { kunci, baris } = buatBaris({ izin: ["referensi"] });
      const { panggil } = await siapkan([baris]);
      const hasil = await panggil(`/uji/${NIM}`, kunci);

      expect(hasil.statusCode).toBe(403);
      expect(hasil.json().errors[0].message).toBe("Diperlukan izin: mahasiswa");
   });

   test("rute data tanpa izin menggagalkan start", async () => {
      const rute: RouteGroup[] = [{ prefix: "/lupa", controller: [async (fastify) => void fastify.get("", async () => ({}))] }];

      await expect(siapkan([], { rute })).rejects.toThrow("/lupa");
   });

   test("/health tidak memerlukan key", async () => {
      const { panggil } = await siapkan([]);
      expect((await panggil("/health")).statusCode).toBe(200);
   });
});

describe("validasi", () => {
   test("parameter tidak dikenal ditolak, bukan diabaikan", async () => {
      const { kunci, baris } = buatBaris();
      const { panggil } = await siapkan([baris]);
      const hasil = await panggil(`/uji/${NIM}?angktan=2022`, kunci);

      expect(hasil.statusCode).toBe(400);
      expect(hasil.json().errors[0].field).toBe("angktan");
   });

   test.each(["limit=201", "limit=0", "page=0", "page=abc"])("%s ditolak", async (query) => {
      const { kunci, baris } = buatBaris();
      const { panggil } = await siapkan([baris]);
      const hasil = await panggil(`/uji/${NIM}?${query}`, kunci);

      expect(hasil.statusCode).toBe(400);
      expect(hasil.json().errors[0].field).toBe(query.split("=")[0]);
   });

   test.each(["POST", "HEAD"] as const)("metode %s tidak tersedia", async (metode) => {
      const { kunci, baris } = buatBaris();
      const { panggil } = await siapkan([baris]);
      expect((await panggil(`/uji/${NIM}`, kunci, metode)).statusCode).toBe(404);
   });
});

describe("batas permintaan", () => {
   test("dua key milik satu aplikasi berbagi jatah, aplikasi lain tidak terpengaruh", async () => {
      const a = buatBaris({ batas: 2 });
      const b = buatBaris({ batas: 2 });
      const lain = buatBaris({ batas: 2, idKlien: "klien-2" });
      const { panggil } = await siapkan([a.baris, b.baris, lain.baris]);

      expect((await panggil(`/uji/${NIM}`, a.kunci)).statusCode).toBe(200);
      expect((await panggil(`/uji/${NIM}`, b.kunci)).statusCode).toBe(200);
      const ketiga = await panggil(`/uji/${NIM}`, a.kunci);
      expect(ketiga.statusCode).toBe(429);
      expect(ketiga.json()).toEqual({ success: false, message: "Batas permintaan terlampaui", errors: [] });
      expect((await panggil(`/uji/${NIM}`, lain.kunci)).statusCode).toBe(200);
   });

   test("key tidak valid ke-21 dari satu IP ditolak 429 dan tidak dicatat, key valid tetap jalan", async () => {
      const { kunci, baris } = buatBaris();
      const { panggil, catatan } = await siapkan([baris]);

      for (let i = 0; i < 20; i++) expect((await panggil(`/uji/${NIM}`, "asal")).statusCode).toBe(401);
      expect((await panggil(`/uji/${NIM}`, "asal")).statusCode).toBe(429);
      expect(catatan).toHaveLength(20);
      expect((await panggil(`/uji/${NIM}`, kunci)).statusCode).toBe(200);
   });
});

describe("catatan dan log", () => {
   test("mencatat pola endpoint tanpa NIM dan key", async () => {
      const { kunci, baris } = buatBaris();
      const { panggil, catatan, log } = await siapkan([baris]);
      await panggil(`/uji/${NIM}`, kunci);

      expect(catatan).toHaveLength(1);
      expect(catatan[0]).toMatchObject({ id_klien: "klien-1", awalan: baris.awalan, endpoint: "/uji/:nim", kode_respons: 200 });
      expect(Number.isInteger(catatan[0].durasi_ms)).toBe(true);
      const semua = JSON.stringify(catatan) + log.join("");
      expect(semua).not.toContain(NIM);
      expect(semua).not.toContain(kunci);
   });

   test("gagal mencatat tidak menggagalkan data, tetapi terlihat di log", async () => {
      const { kunci, baris } = buatBaris();
      const { panggil, log } = await siapkan([baris], { gagalCatat: true });

      expect((await panggil(`/uji/${NIM}`, kunci)).statusCode).toBe(200);
      expect(log.join("")).toContain("Gagal menulis catatan akses");
   });

   test("galat tak terduga menjadi 500 tanpa pesan asli", async () => {
      const { kunci, baris } = buatBaris();
      const { panggil, log } = await siapkan([baris]);
      const hasil = await panggil("/uji/rusak", kunci);

      expect(hasil.statusCode).toBe(500);
      expect(hasil.json()).toEqual({ success: false, message: "Terjadi kesalahan pada server", errors: [] });
      expect(log.join("")).toContain("/uji/:nim");
      expect(log.join("")).not.toContain("rahasia internal");
   });
});

describe("dokumentasi", () => {
   const SANDI = "sandi:uji-é";
   const ALAMAT = ["/docs", "/docs/", "/docs/json", "/docs/yaml", "/docs/static/swagger-ui-bundle.js"];

   const bangun = async (produksi: boolean, sandiDokumentasi?: string) => {
      app = await buatAplikasi({ prisma: {} as never, produksi, sandiDokumentasi });
      return app;
   };

   const basic = (pengguna: string, sandi: string) => ({
      authorization: `Basic ${Buffer.from(`${pengguna}:${sandi}`).toString("base64")}`,
   });

   test("di luar produksi terbuka tanpa kata sandi", async () => {
      expect((await (await bangun(false)).inject("/docs/json")).statusCode).toBe(200);
   });

   test.each([undefined, ""])("di produksi tanpa kata sandi (%p) halaman tidak tersedia", async (sandi) => {
      const aplikasi = await bangun(true, sandi);
      for (const url of ALAMAT) expect((await aplikasi.inject(url)).statusCode).toBe(404);
   });

   test("di produksi semua alamat dokumentasi meminta kata sandi", async () => {
      const aplikasi = await bangun(true, SANDI);

      for (const url of ALAMAT) {
         const ditolak = await aplikasi.inject(url);
         expect(ditolak.statusCode).toBe(401);
         expect(ditolak.headers["www-authenticate"]).toStartWith("Basic ");
         expect((await aplikasi.inject({ url, headers: basic("docs", SANDI) })).statusCode).toBe(200);
      }
   });

   test("kredensial salah ditolak, lalu dibatasi per IP termasuk tebakan yang benar", async () => {
      const aplikasi = await bangun(true, SANDI);
      const salah = [basic("docs", "salah"), basic("lain", SANDI), basic("docs", "")];

      expect((await aplikasi.inject({ url: "/docs/json", headers: { authorization: "Bearer abc" } })).statusCode).toBe(401);

      for (let i = 0; i < 60; i++) {
         expect((await aplikasi.inject({ url: "/docs/json", headers: salah[i % salah.length] })).statusCode).toBe(401);
      }
      expect((await aplikasi.inject({ url: "/docs/json", headers: salah[0] })).statusCode).toBe(429);
      expect((await aplikasi.inject({ url: "/docs/json", headers: basic("docs", SANDI) })).statusCode).toBe(429);
   });

   test("permintaan tanpa kredensial tidak menghabiskan batas percobaan", async () => {
      const aplikasi = await bangun(true, SANDI);

      for (let i = 0; i < 65; i++) expect((await aplikasi.inject("/docs/json")).statusCode).toBe(401);
      expect((await aplikasi.inject({ url: "/docs/json", headers: basic("docs", SANDI) })).statusCode).toBe(200);
   });

   test("CSP tidak memaksa HTTPS dan /health tetap terbuka", async () => {
      const aplikasi = await bangun(true, SANDI);
      const halaman = await aplikasi.inject({ url: "/docs/", headers: basic("docs", SANDI) });

      expect(halaman.headers["content-security-policy"]).toContain("script-src 'self'");
      expect(halaman.headers["content-security-policy"]).not.toContain("upgrade-insecure-requests");
      expect((await aplikasi.inject("/health")).statusCode).toBe(200);
   });

   test("OpenAPI memuat sembilan endpoint data ber-key; hanya pencarian mahasiswa yang memakai POST", async () => {
      const dokumen = (await bangun(true)).swagger() as unknown as {
         paths: Record<string, Record<string, unknown>>;
         components: { securitySchemes: Record<string, unknown> };
         security: unknown[];
      };

      expect(Object.keys(dokumen.paths).sort()).toEqual([
         "/api/v1/mahasiswa/cari",
         "/mahasiswa",
         "/mahasiswa/cari",
         "/mahasiswa/{nim}",
         "/referensi/fakultas",
         "/referensi/periode",
         "/referensi/program-studi",
         "/referensi/status-mahasiswa",
         "/rekap/mahasiswa",
      ]);
      for (const [alamat, metode] of Object.entries(dokumen.paths)) {
         expect(Object.keys(metode)).toEqual([alamat.endsWith("/mahasiswa/cari") ? "post" : "get"]);
      }
      expect(dokumen.components.securitySchemes.apiKey).toEqual({ type: "apiKey", in: "header", name: "X-API-Key" });
      expect(dokumen.security).toEqual([{ apiKey: [] }]);
   });

   test("di balik reverse proxy, aset dan alamat server memakai prefiks publik", async () => {
      const aplikasi = await buatAplikasi({
         prisma: {} as never,
         produksi: true,
         sandiDokumentasi: SANDI,
         prefiksPublik: "/api/integrasi",
      });
      const headers = basic("docs", SANDI);
      const halaman = await aplikasi.inject({ url: "/docs", headers });
      const spesifikasi = await aplikasi.inject({ url: "/docs/json", headers });
      await aplikasi.close();

      expect(halaman.body).toContain('src="/api/integrasi/docs/static/swagger-ui-bundle.js"');
      expect(halaman.body).not.toContain('"/docs/static/');
      expect(spesifikasi.json().servers).toEqual([{ url: "/api/integrasi" }]);
   });
});
