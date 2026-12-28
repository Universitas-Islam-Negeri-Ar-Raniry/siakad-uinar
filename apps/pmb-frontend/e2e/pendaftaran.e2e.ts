import { afterAll, beforeAll, expect, test } from "bun:test";
import { Buffer } from "node:buffer";
import { chromium, type Browser, type Page } from "playwright";

const appDir = import.meta.dir.replace(/\/e2e$/, "");
const baseUrl = "http://localhost:11006";
const idPendaftar = "8bf2f46b-45d0-4b13-95f5-cc755d86cf8b";
const tanggal = "2030-01-01";
const waktu = `${tanggal}T00:00:00.000Z`;
const sesi = {
   session: {
      id: "session-e2e",
      userId: "user-e2e",
      token: "session-token-e2e",
      expiresAt: "2030-01-02T00:00:00.000Z",
      createdAt: waktu,
      updatedAt: waktu,
   },
   user: {
      id: "user-e2e",
      name: "Alya",
      email: "alya@example.test",
      emailVerified: true,
      createdAt: waktu,
      updatedAt: waktu,
   },
};

let server: ReturnType<typeof Bun.spawn>;
let browser: Browser;

async function tungguServer() {
   const tenggat = Date.now() + 20_000;
   while (Date.now() < tenggat) {
      try {
         if ((await fetch(baseUrl)).ok) return;
      } catch {
         await Bun.sleep(250);
      }
   }
   throw new Error("Vite dev server did not start within 20 seconds.");
}

async function siapkanApi(page: Page) {
   await page.route("**/api/auth/**", (route) => route.fulfill({ json: sesi }));
   await page.route("**/portal/pendaftaran/form-options", (route) =>
      route.fulfill({
         json: {
            data: {
               agama: [],
               negara: [],
               jenis_tinggal: [],
               alat_transportasi: [],
               jas_almamater: [],
               suku: [],
               kebutuhan_khusus: [],
               jenjang_pend: [],
               pekerjaan: [],
               penghasilan: [],
            },
         },
      }),
   );
}

beforeAll(async () => {
   server = Bun.spawn(["bun", "run", "dev", "--", "--host", "127.0.0.1"], {
      cwd: appDir,
      env: { ...process.env, VITE_API_ENDPOINT: "http://127.0.0.1:3100" },
      stdout: "ignore",
      stderr: "ignore",
   });
   const serverGagalStart = server.exited.then((code) => {
      throw new Error(`Vite dev server exited before becoming ready (code ${code}).`);
   });
   await Promise.race([tungguServer(), serverGagalStart]);
   browser = await chromium.launch({ headless: true });
});

afterAll(async () => {
   await browser?.close();
   server?.kill();
   await server?.exited;
});

test(
   "pendaftar dapat memeriksa pembayaran, melihat progres unggah, dan melanjutkan ke berkas",
   async () => {
   const context = await browser.newContext();
   const page = await context.newPage();
   let jumlahPermintaanDetail = 0;
   let berkasSudahDiunggah = false;
   let mulaiUnggah!: () => void;
   let lepaskanUnggah!: () => void;
   const unggahDimulai = new Promise<void>((resolve) => (mulaiUnggah = resolve));
   const tahanUnggah = new Promise<void>((resolve) => (lepaskanUnggah = resolve));

   await siapkanApi(page);
   await page.setViewportSize({ width: 375, height: 812 });
   page.on("pageerror", (error) => console.error("Browser page error:", error.message));
   page.on("requestfailed", (request) => console.error("Browser request failed:", request.url(), request.failure()?.errorText));
   await page.route(`**/portal/pendaftaran/${idPendaftar}`, (route) => {
      jumlahPermintaanDetail += 1;
      const sudahLunas = jumlahPermintaanDetail > 1;
      return route.fulfill({
         json: {
            data: {
               pendaftar: {
                  kode_pendaftar: "PMB001",
                  nama_mahasiswa: "Alya",
                  finalisasi_data: "TIDAK",
                  jenis_program_periode_pendaftaran: { jenis_program: { nama: "Sarjana" } },
                  kebutuhan_khusus_pendaftar: [],
               },
               periode: {
                  status: "AKTIF",
                  tanggal_mulai: tanggal,
                  tanggal_berakhir: tanggal,
                  tanggal_akhir_finalisasi: tanggal,
                  gelombang: { nama: "Gelombang 1" },
                  jalur_pendaftaran: { id: 1, nama: "Jalur Mandiri" },
                  sistem_kuliah: { nama: "Reguler" },
                  tingkat_pend: { jenjang: "S1" },
               },
               keluarga: { ayah: null, ibu: null, wali: null },
               pendidikan: null,
               pilihan: [],
               prodi_tersedia: [],
               jumlah_pilihan: 0,
               jumlah_pilihan_wajib: 0,
               kelengkapan: {
                  ayah: false,
                  ibu: false,
                  pendidikan: false,
                  jumlah_pilihan: 0,
                  berkas_wajib: 0,
                  berkas_terisi: 0,
                  foto: true,
                  bayar_formulir: sudahLunas,
               },
               foto: null,
               kartu: { tersedia: false, alasan: null },
               kelulusan: { diumumkan: false },
               jalur: "MANDIRI",
               tagihan_formulir: {
                  nominal: 250000,
                  batas_bayar: tanggal,
                  nomor_tagihan: "INV-E2E",
                  status: sudahLunas ? "LUNAS" : "BELUM",
               },
               status_bayar_formulir: sudahLunas ? "IYA" : "TIDAK",
               prefill_ibu: null,
               terkunci: null,
               tahapan_seleksi: [],
            },
         },
         },
      );
   });
   await page.route(`**/portal/pendaftaran/${idPendaftar}/berkas`, (route) =>
      route.fulfill({
         json: {
            data: [
               {
                  id: "syarat-1",
                  wajib: "IYA",
                  status_tampil: null,
                  boleh_perbaiki: false,
                  syarat_seleksi: {
                     kode: "IJAZAH",
                     nama: "Ijazah",
                     tipe_syarat: "upload_berkas",
                     link_file_template: null,
                  },
                  berkas: berkasSudahDiunggah
                     ? {
                          nama_berkas: "ijazah.pdf",
                          mime_type: "application/pdf",
                          link: null,
                          diperbarui: waktu,
                          status_verifikasi: "MENUNGGU",
                          catatan_verifikasi: null,
                       }
                     : null,
               },
            ],
         },
      }),
   );
   await page.route(`**/portal/pendaftaran/${idPendaftar}/berkas/syarat-1`, async (route) => {
      mulaiUnggah();
      await tahanUnggah;
      berkasSudahDiunggah = true;
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) });
   });

   await page.goto(`${baseUrl}/daftar/${idPendaftar}`, { waitUntil: "domcontentloaded", timeout: 10_000 });
   await page.getByRole("tablist", { name: "Langkah pendaftaran" }).waitFor();
   await page.getByRole("tab", { name: /2\. Pembayaran/ }).click({ timeout: 10_000 });
   await page.getByRole("button", { name: "Periksa status" }).click();
   await page.getByText("Pembayaran formulir sudah dikonfirmasi. Silakan lanjutkan mengisi berkas.").waitFor();
   await page.getByRole("status").filter({ hasText: "Status terakhir diperiksa:" }).waitFor();
   const permintaanBerkas = page.waitForResponse((response) => response.url().endsWith(`/portal/pendaftaran/${idPendaftar}/berkas`));
   await page.getByRole("button", { name: "Lanjut ke berkas" }).click();
   expect((await permintaanBerkas).ok()).toBe(true);
   const tabBerkas = page.getByRole("tab", { name: /3\. Berkas Administrasi/ });
   await tabBerkas.waitFor();
   expect(await tabBerkas.getAttribute("data-state")).toBe("active");
   await page.locator('input[accept="application/pdf,image/jpeg,image/png"]').setInputFiles({
      name: "ijazah.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4 test"),
   });
   await unggahDimulai;
   await page.getByRole("progressbar", { name: "Progres unggah berkas" }).waitFor();
   lepaskanUnggah();
   await page.getByText("ijazah.pdf").waitFor();
   await context.close();
});

test("dashboard menampilkan langkah yang belum lengkap dan tujuan lanjutannya", async () => {
   const context = await browser.newContext();
   const page = await context.newPage();

   await siapkanApi(page);
   await page.route("**/public/periode", (route) => route.fulfill({ json: { data: [] } }));
   await page.route("**/portal/pendaftaran", (route) =>
      route.fulfill({
         json: {
            data: [
               {
                  id: idPendaftar,
                  kode_pendaftar: "PMB001",
                  nama_mahasiswa: "Alya",
                  tanggal_daftar: tanggal,
                  aktif: "IYA",
                  finalisasi_data: "TIDAK",
                  status_bayar_formulir: "TIDAK",
                  jalur: "MANDIRI",
                  jumlah_pilihan_wajib: 1,
                  ada_tagihan_formulir: true,
                  kelengkapan: {
                     ayah: false,
                     ibu: false,
                     pendidikan: false,
                     jumlah_pilihan: 0,
                     berkas_wajib: 1,
                     berkas_terisi: 0,
                     foto: false,
                     bayar_formulir: false,
                  },
                  periode_pendaftaran: {
                     id: "periode-1",
                     status: "AKTIF",
                     tanggal_mulai: tanggal,
                     tanggal_berakhir: tanggal,
                     tanggal_akhir_finalisasi: tanggal,
                     gelombang: { nama: "Gelombang 1" },
                     jalur_pendaftaran: { id: 1, nama: "Jalur Mandiri" },
                     sistem_kuliah: { nama: "Reguler" },
                     tingkat_pend: { jenjang: "S1" },
                  },
                  jenis_program_periode_pendaftaran: { jenis_program: { nama: "Sarjana" } },
               },
            ],
         },
      }),
   );

   await page.goto(`${baseUrl}/daftar`, { waitUntil: "domcontentloaded", timeout: 10_000 });
   const progres = page.getByRole("progressbar", { name: "Progres pendaftaran PMB001" });
   await progres.waitFor();
   expect(await progres.getAttribute("aria-valuenow")).toBe("0");
   const lanjutkan = page.getByRole("link", { name: /Lanjutkan: Biodata dan pas foto/ });
   await lanjutkan.waitFor();
   expect(await lanjutkan.getAttribute("href")).toBe(`/daftar/${idPendaftar}#biodata`);
   await context.close();
});
