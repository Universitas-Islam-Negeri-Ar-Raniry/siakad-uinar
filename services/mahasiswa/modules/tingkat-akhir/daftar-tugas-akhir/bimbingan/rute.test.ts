import multipart from "@fastify/multipart";
import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import Fastify from "fastify";
import { Readable } from "node:stream";
import * as cache from "../../../../helpers/redis/cache";
import * as penyimpanan from "../../../../lib/google-drive";
import ajvCompilerPlugin from "../../../../middleware/ajv-compiler";
import { tingkatAkhirBimbinganController } from "./controller";

const TA = "11111111-1111-4111-8111-111111111111";
const DOSEN = "22222222-2222-4222-8222-222222222222";
const ID = "33333333-3333-4333-8333-333333333333";
const ASING = "44444444-4444-4444-8444-444444444444";
const LAMA = { file_name: "lama.pdf", view_link: "https://drive.google.com/file/d/berkas-lama-123/view", download_link: null };
const PDF = Buffer.from("%PDF-1.7\n%isi berkas");
const ISIAN = { tanggal_bimbingan: "2026-12-01", id_dosen_pembimbing_ta: DOSEN, topik: "Bab 1" };

type Opsi = { where?: Record<string, unknown>; data?: Record<string, unknown>; create?: object; update?: object };

let mata: { mockRestore: () => void }[];
let dihapus: (string | null | undefined)[];

beforeEach(() => {
   dihapus = [];
   mata = [
      spyOn(cache, "forgetByPatternDebounced").mockImplementation(() => {}),
      spyOn(penyimpanan, "getDrive").mockImplementation((() => ({})) as never),
      spyOn(penyimpanan, "deleteGoogleDriveFile").mockImplementation(async (link) => void dihapus.push(link)),
      spyOn(penyimpanan, "bacaGoogleDriveFile").mockImplementation((async () => Readable.from(PDF)) as never),
      spyOn(penyimpanan, "uploadFileToGoogleDrive").mockImplementation(async () => ({
         id: "baru",
         name: "baru.pdf",
         viewLink: "tautan-baru",
         downloadLink: "unduh-baru",
      })),
   ];
});

afterEach(() => mata.forEach((item) => item.mockRestore()));

/** `berubah`: 0 meniru keputusan pemeriksa yang masuk lebih dulu. */
const siapkan = async ({ status = "AKTIF", disetujui = "TIDAK", lampiran = LAMA as object | null, berubah = 1, gagal = false } = {}) => {
   const tulis: [string, Opsi][] = [];
   const catat = (nama: string, hasil: unknown) => async (opsi: Opsi) => {
      tulis.push([nama, opsi]);
      if (gagal) throw new Error("database putus");
      return hasil;
   };
   const prisma = {
      tugas_akhir: {
         findFirst: async ({ where }: { where: { id: string; riwayat_pendidikan: { nim: string } } }) =>
            where.id === TA && where.riwayat_pendidikan.nim === "pemilik"
               ? {
                    status,
                    dosen_pembimbing_ta: [{ id: DOSEN, nip: "1", nama: "Dosen" }],
                    konsultasi_bimbingan_ta: [
                       {
                          id: ID,
                          topik: "Bab 1",
                          deskripsi: null,
                          link_pendukung: null,
                          tanggal_bimbingan: "2026-12-01T00:00:00.000Z",
                          disetujui,
                          catatan: null,
                          dosen_pembimbing_ta: { id: DOSEN, nip: "1", nama: "Dosen" },
                          lampiran_konsultasi_ta: lampiran,
                       },
                    ],
                 }
               : null,
      },
      konsultasi_bimbingan_ta: {
         create: catat("tambah", { id: ID }),
         updateMany: catat("ubah", { count: berubah }),
         delete: catat("hapus", { id: ID }),
      },
      lampiran_konsultasi_ta: {
         findUnique: async () => lampiran,
         upsert: catat("lampiran", {}),
         deleteMany: catat("hapus lampiran", { count: 1 }),
      },
      $transaction: async (jalankan: (tx: unknown) => Promise<unknown>) => await jalankan(prisma),
   };
   const app = Fastify();

   await app.register(multipart, { limits: { fileSize: 1024 } });
   await app.register(ajvCompilerPlugin);
   app.decorate("prisma", prisma as never);
   app.decorateRequest("user");
   app.addHook("onRequest", async (request) => {
      request.user = { preferred_username: request.headers.authorization } as never;
   });
   await app.register(tingkatAkhirBimbinganController);

   const kirim = async (method: "POST" | "PUT", isian: object, berkas?: Buffer, { nim = "pemilik", id = ID } = {}) => {
      const form = new FormData();
      // Berkas sengaja lebih dulu: urutan bagian tidak boleh berpengaruh.
      if (berkas) form.append("lampiran", new Blob([new Uint8Array(berkas)]), "bab.pdf");
      for (const [kunci, nilai] of Object.entries(isian)) form.append(kunci, String(nilai));
      const badan = new Response(form);
      const tipe = badan.headers.get("content-type") ?? "";

      return await app.inject({
         method,
         url: `/${TA}/bimbingan${method === "PUT" ? `/${id}` : ""}`,
         payload: Buffer.from(await badan.arrayBuffer()),
         headers: { authorization: nim, "content-type": tipe },
      });
   };
   const minta = async (method: "GET" | "DELETE", ujung = "", nim = "pemilik") =>
      await app.inject({ method, url: `/${TA}/bimbingan${ujung}`, headers: { authorization: nim } });

   return { kirim, minta, tulis };
};

test("daftar hanya untuk pemilik dan tidak memuat tautan Drive", async () => {
   const { minta } = await siapkan();
   const hasil = await minta("GET");

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json().data).toMatchObject({ aktif: true, pembimbing: [{ id: DOSEN }], bimbingan: [{ id: ID, ada_lampiran: true }] });
   expect(hasil.body).not.toContain("drive.google");
   expect((await minta("GET", "", "lain")).statusCode).toBe(404);
});

test("catatan baru tersimpan menunggu, dengan atau tanpa lampiran", async () => {
   const { kirim, tulis } = await siapkan();

   expect((await kirim("POST", ISIAN)).statusCode).toBe(200);
   expect(tulis[0][1].data).toMatchObject({ id_tugas_akhir: TA, topik: "Bab 1", disetujui: "TIDAK", user_modified: "pemilik" });
   expect(tulis[0][1].data).not.toHaveProperty("lampiran_konsultasi_ta");

   expect((await kirim("POST", ISIAN, PDF)).statusCode).toBe(200);
   expect(tulis[1][1].data).toMatchObject({ lampiran_konsultasi_ta: { create: { file_name: "baru.pdf" } } });
});

test("isian atau berkas yang salah ditolak sebelum mengunggah", async () => {
   const { kirim, tulis } = await siapkan();
   const salah = await kirim("POST", { ...ISIAN, topik: " ", tanggal_bimbingan: "2999-01-01" }, PDF);

   expect(salah.statusCode).toBe(400);
   expect(Object.keys(salah.json().errors).sort()).toEqual(["tanggal_bimbingan", "topik"]);
   expect((await kirim("POST", ISIAN, Buffer.from("bukan pdf"))).json().errors).toHaveProperty("lampiran");
   expect((await kirim("POST", ISIAN, Buffer.alloc(2048, "%PDF-1.7"))).json().errors).toEqual({
      lampiran: "Ukuran berkas maksimal 10 MB.",
   });
   expect(tulis).toEqual([]);
   expect(penyimpanan.uploadFileToGoogleDrive).not.toHaveBeenCalled();
});

test("perubahan mengembalikan status ke menunggu dan hanya mengenai yang belum disetujui", async () => {
   const { kirim, tulis } = await siapkan();

   expect((await kirim("PUT", ISIAN)).statusCode).toBe(200);
   expect(tulis).toHaveLength(1);
   expect(tulis[0][1].data).toMatchObject({ topik: "Bab 1", disetujui: "TIDAK", catatan: null });
   expect(tulis[0][1].where).toMatchObject({
      id: ID,
      id_tugas_akhir: TA,
      OR: [{ disetujui: null }, { disetujui: { not: "IYA" } }],
      tugas_akhir: { status: "AKTIF", riwayat_pendidikan: { nim: "pemilik" } },
   });
   expect(dihapus).toEqual([]);

   expect((await kirim("PUT", ISIAN, PDF)).statusCode).toBe(200);
   expect(tulis.at(-1)?.[0]).toBe("lampiran");
   expect(dihapus).toEqual([LAMA.view_link]);
});

test("milik orang lain 404; disetujui atau tugas akhir tidak aktif 409", async () => {
   const { kirim, minta, tulis } = await siapkan();

   expect((await kirim("POST", ISIAN, undefined, { nim: "lain" })).statusCode).toBe(404);
   expect((await kirim("PUT", ISIAN, undefined, { nim: "lain" })).statusCode).toBe(404);
   expect((await kirim("PUT", ISIAN, undefined, { id: ASING })).statusCode).toBe(404);
   expect((await minta("DELETE", `/${ID}`, "lain")).statusCode).toBe(404);
   expect((await minta("GET", `/${ID}/lampiran`, "lain")).statusCode).toBe(404);
   expect(tulis).toEqual([]);

   for (const keadaan of [{ disetujui: "IYA" }, { status: "SELESAI" }]) {
      const terkunci = await siapkan(keadaan);
      expect((await terkunci.kirim("PUT", ISIAN)).statusCode).toBe(409);
      expect((await terkunci.minta("DELETE", `/${ID}`)).statusCode).toBe(409);
      expect(terkunci.tulis).toEqual([]);
   }
   expect((await (await siapkan({ status: "SELESAI" })).kirim("POST", ISIAN)).statusCode).toBe(409);
});

test("disetujui saat sedang dikirim: 409 dan berkas barunya dibuang", async () => {
   const { kirim, minta, tulis } = await siapkan({ berubah: 0 });

   expect((await kirim("PUT", ISIAN, PDF)).statusCode).toBe(409);
   expect(dihapus).toEqual(["tautan-baru"]);
   expect((await minta("DELETE", `/${ID}`)).statusCode).toBe(409);
   expect(tulis.map(([nama]) => nama)).toEqual(["ubah", "ubah"]);
});

test("berkas baru dibuang bila penyimpanan gagal", async () => {
   const { kirim } = await siapkan({ gagal: true });

   expect((await kirim("POST", ISIAN, PDF)).statusCode).toBe(500);
   expect((await kirim("PUT", ISIAN, PDF)).statusCode).toBe(500);
   expect(dihapus).toEqual(["tautan-baru", "tautan-baru"]);
});

test("hapus membuang catatan, lampiran, lalu berkasnya", async () => {
   const { minta, tulis } = await siapkan();

   expect((await minta("DELETE", `/${ID}`)).statusCode).toBe(200);
   expect(tulis.map(([nama]) => nama)).toEqual(["ubah", "hapus lampiran", "hapus"]);
   expect(dihapus).toEqual([LAMA.view_link]);
});

test("lampiran dibuka lewat server tanpa disimpan browser", async () => {
   const { minta } = await siapkan();
   const hasil = await minta("GET", `/${ID}/lampiran`);

   expect(hasil.body).toBe(PDF.toString());
   expect(hasil.headers).toMatchObject({ "content-type": "application/pdf", "cache-control": "private, no-store" });
   expect((await (await siapkan({ lampiran: null })).minta("GET", `/${ID}/lampiran`)).statusCode).toBe(404);
});
