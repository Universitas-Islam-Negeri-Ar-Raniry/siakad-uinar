import multipart from "@fastify/multipart";
import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import Fastify from "fastify";
import { Readable } from "node:stream";
import * as cache from "../../../../helpers/redis/cache";
import * as penyimpanan from "../../../../lib/google-drive";
import ajvCompilerPlugin from "../../../../middleware/ajv-compiler";
import { tingkatAkhirSyaratUjianController } from "./controller";

const TA = "11111111-1111-4111-8111-111111111111";
const SYARAT = "22222222-2222-4222-8222-222222222222";
const SYARAT_TERKUNCI = "33333333-3333-4333-8333-333333333333";
const ASING = "44444444-4444-4444-8444-444444444444";
const TAUTAN_LAMA = "https://drive.google.com/file/d/berkas-lama-123/view";
const PDF = Buffer.from("%PDF-1.7\n%isi berkas");

type Baris = Record<string, unknown>;
type Lampiran = { file_name: string | null; is_valid: string | null; catatan?: string | null };

const syarat = (id: string) => ({ id, keterangan: null, referensi_tugas_akhir: { nama: "KTP" } });
const tahap = (id: string, daftar: object[]) => ({ id, tahap_tugas_akhir: { nama: id }, syarat_tugas_akhir: daftar });

let mata: { mockRestore: () => void }[];
let dihapus: (string | null | undefined)[];
let diunggah: { folderId: string; mimeType: string }[];

beforeEach(() => {
   dihapus = [];
   diunggah = [];
   mata = [
      spyOn(cache, "forgetByPatternDebounced").mockImplementation(() => {}),
      spyOn(penyimpanan, "getDrive").mockImplementation((() => ({})) as never),
      spyOn(penyimpanan, "deleteGoogleDriveFile").mockImplementation(async (link) => void dihapus.push(link)),
      spyOn(penyimpanan, "bacaGoogleDriveFile").mockImplementation((async () => Readable.from(PDF)) as never),
      spyOn(penyimpanan, "uploadFileToGoogleDrive").mockImplementation(async ({ folderId, mimeType }) => {
         diunggah.push({ folderId, mimeType });
         return { id: "baru", name: "baru.pdf", viewLink: "tautan-baru", downloadLink: "unduh-baru" };
      }),
   ];
});

afterEach(() => mata.forEach((item) => item.mockRestore()));

/** `berubah`: jumlah baris yang berhasil ditulis; 0 meniru keputusan pemeriksa yang masuk lebih dulu. */
const siapkan = async ({ lampiran, status = "AKTIF", berubah = 1 }: { lampiran?: Lampiran; status?: string; berubah?: number } = {}) => {
   const tulis: { where?: Baris; data: Baris | Baris[] }[] = [];
   const simpan = async (opsi: { where?: Baris; data: Baris | Baris[] }) => (tulis.push(opsi), { count: berubah });
   const app = Fastify();

   await app.register(multipart, { limits: { fileSize: 1024 } });
   await app.register(ajvCompilerPlugin);
   app.decorate("prisma", {
      tugas_akhir: {
         findFirst: async ({ where }: { where: { id: string; riwayat_pendidikan: { nim: string } } }) =>
            where.id === TA && where.riwayat_pendidikan.nim === "pemilik"
               ? {
                    status,
                    id_tahap_aturan_tugas_akhir: "t1",
                    aturan_tugas_akhir: {
                       tahap_aturan_tugas_akhir: [tahap("t1", [syarat(SYARAT)]), tahap("t2", []), tahap("t3", [syarat(SYARAT_TERKUNCI)])],
                    },
                    lampiran_syarat_ujian_ta: lampiran
                       ? [{ id_syarat_tugas_akhir: SYARAT, view_link: TAUTAN_LAMA, download_link: null, catatan: null, ...lampiran }]
                       : [],
                 }
               : null,
      },
      lampiran_syarat_ujian_ta: { createMany: simpan, updateMany: simpan },
   } as never);
   app.decorateRequest("user");
   app.addHook("onRequest", async (request) => {
      request.user = { preferred_username: request.headers.authorization } as never;
   });
   await app.register(tingkatAkhirSyaratUjianController);

   const unggah = async (id = SYARAT, isi: Buffer = PDF, nim = "pemilik") => {
      const form = new FormData();
      form.append("berkas", new Blob([new Uint8Array(isi)]), "ktp.pdf");
      const badan = new Response(form);
      const tipe = badan.headers.get("content-type") ?? "";

      return await app.inject({
         method: "POST",
         url: `/${TA}/syarat-ujian/${id}`,
         payload: Buffer.from(await badan.arrayBuffer()),
         headers: { authorization: nim, "content-type": tipe },
      });
   };
   const buka = async (url: string, nim = "pemilik") => await app.inject({ url, headers: { authorization: nim } });

   return { unggah, buka, tulis };
};

test("unggahan pertama disimpan untuk diperiksa", async () => {
   const { unggah, tulis } = await siapkan();

   expect((await unggah()).statusCode).toBe(200);
   expect(diunggah).toEqual([{ folderId: "1gH95QfIzY9ibt6qZTn4ledrhAeR8vQfL", mimeType: "application/pdf" }]);
   expect(tulis[0].data).toMatchObject([{ id_tugas_akhir: TA, id_syarat_tugas_akhir: SYARAT, file_name: "baru.pdf", is_valid: "TIDAK" }]);
   expect(dihapus).toEqual([]);
});

test("berkas pengganti kembali menunggu dan berkas lama dibuang", async () => {
   const { unggah, tulis } = await siapkan({ lampiran: { file_name: "lama.pdf", is_valid: "TIDAK", catatan: "buram" } });

   expect((await unggah()).statusCode).toBe(200);
   expect(tulis[0].where).toMatchObject({ file_name: "lama.pdf" });
   expect(tulis[0].data).toMatchObject({ file_name: "baru.pdf", is_valid: "TIDAK", catatan: null, tanggal_validasi: null });
   expect(dihapus).toEqual([TAUTAN_LAMA]);
});

test("unggahan yang didahului keputusan pemeriksa ditolak tanpa menyentuh berkas lama", async () => {
   const { unggah } = await siapkan({ lampiran: { file_name: "lama.pdf", is_valid: "TIDAK" }, berubah: 0 });

   expect((await unggah()).statusCode).toBe(409);
   expect(dihapus).toEqual(["tautan-baru"]);
});

test("berkas valid, tahap terkunci, dan tugas akhir tidak aktif tidak menerima unggahan", async () => {
   expect((await (await siapkan({ lampiran: { file_name: "a.pdf", is_valid: "IYA" } })).unggah()).statusCode).toBe(409);
   expect((await (await siapkan()).unggah(SYARAT_TERKUNCI)).statusCode).toBe(409);
   expect((await (await siapkan({ status: "SELESAI" })).unggah()).statusCode).toBe(409);
   expect(diunggah).toEqual([]);
});

test("tugas akhir orang lain dan syarat asing dijawab 404", async () => {
   const { unggah, buka } = await siapkan({ lampiran: { file_name: "a.pdf", is_valid: "TIDAK" } });

   expect((await unggah(SYARAT, PDF, "orang-lain")).statusCode).toBe(404);
   expect((await unggah(ASING)).statusCode).toBe(404);
   expect((await buka(`/${TA}/syarat-ujian`, "orang-lain")).statusCode).toBe(404);
   expect((await buka(`/${TA}/syarat-ujian/${SYARAT}/berkas`, "orang-lain")).statusCode).toBe(404);
   expect(diunggah).toEqual([]);
});

test("isi berkas dan ukurannya diperiksa", async () => {
   const { unggah } = await siapkan();
   const bukanDokumen = await unggah(SYARAT, Buffer.from("<script>alert(1)</script>"));
   const terlaluBesar = await unggah(SYARAT, Buffer.concat([PDF, Buffer.alloc(2048)]));

   expect(bukanDokumen.statusCode).toBe(400);
   expect(terlaluBesar.statusCode).toBe(400);
   expect(terlaluBesar.json().message).toContain("10 MB");
   expect(diunggah).toEqual([]);
});

test("pemilik membuka berkasnya lewat server", async () => {
   const { buka } = await siapkan({ lampiran: { file_name: "a.pdf", is_valid: "IYA" } });
   const res = await buka(`/${TA}/syarat-ujian/${SYARAT}/berkas`);

   expect(res.statusCode).toBe(200);
   expect(res.headers["content-type"]).toBe("application/pdf");
   expect(res.headers["cache-control"]).toContain("no-store");
   expect(res.rawPayload).toEqual(PDF);
});

test("syarat yang belum punya berkas dijawab 404 saat dibuka", async () => {
   const { buka } = await siapkan();

   expect((await buka(`/${TA}/syarat-ujian/${SYARAT}/berkas`)).statusCode).toBe(404);
});

test("daftar syarat memuat status terbaru", async () => {
   const { buka } = await siapkan({ lampiran: { file_name: "a.pdf", is_valid: "TIDAK", catatan: "buram" } });
   const res = await buka(`/${TA}/syarat-ujian`);

   expect(res.statusCode).toBe(200);
   expect(res.json().data.tahap[0].syarat[0]).toMatchObject({ nama: "KTP", status: "TOLAK", catatan: "buram", boleh_unggah: true });
});
