/**
 * Uji beban pengisian KRS (service mahasiswa) dengan k6.
 *
 * Mensimulasikan alur mahasiswa di halaman pengisian KRS:
 *   1. buka halaman      -> GET kondisi KRS + GET daftar kelas (paralel, seperti frontend)
 *   2. pilih kelas        -> POST tambah kelas (sebagian VU sengaja berebut kelas yang sama)
 *   3. halaman dimuat ulang -> GET kondisi KRS + GET daftar kelas
 *   4. bersih-bersih      -> DELETE kelas yang tadi ditambahkan (default), atau PUT ajukan (opsional)
 *
 * Setiap VU memakai NIM berbeda dari NIM_FILE. Service harus berjalan dengan LOAD_TEST_AUTH=true
 * (hanya di staging). Lihat README.md di folder ini.
 *
 * Contoh:
 *   k6 run -e BASE_URL=http://staging:3000 -e VUS=500 services/mahasiswa/loadtest/pengisian-krs.js
 */
import http from "k6/http";
import { check, fail, group, sleep } from "k6";
import { SharedArray } from "k6/data";
import exec from "k6/execution";
import { Counter } from "k6/metrics";

// ---------------------------------------------------------------------------
// Konfigurasi (semua bisa diubah lewat -e NAMA=nilai)
// ---------------------------------------------------------------------------

const BASE_URL = (__ENV.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const NIM_FILE = __ENV.NIM_FILE || "./nim.txt";
const VUS = Number(__ENV.VUS || 200);
const RAMP_UP = __ENV.RAMP_UP || "2m";
const HOLD = __ENV.HOLD || "5m";
const RAMP_DOWN = __ENV.RAMP_DOWN || "1m";
/** Maksimum kelas yang dipilih sekali simpan. */
const MAX_KELAS = Number(__ENV.MAX_KELAS || 3);
/** Peluang memilih dari 10 kelas teratas, untuk mensimulasikan perebutan kelas favorit. */
const HOT_RATIO = Number(__ENV.HOT_RATIO || 0.5);
/** Hapus kembali kelas yang ditambahkan di akhir iterasi agar data bisa dipakai untuk uji berulang. */
const CLEANUP = (__ENV.CLEANUP || "true") === "true";
/** Ajukan KRS di akhir iterasi. PERHATIAN: tidak bisa dibatalkan lewat API; KRS VU itu terkunci. */
const AJUKAN = (__ENV.AJUKAN || "false") === "true";

const ENDPOINT = "/akademik/pengisian-krs";

// ---------------------------------------------------------------------------
// Data NIM: satu NIM per baris
// ---------------------------------------------------------------------------

const nims = new SharedArray("nim", () =>
   open(NIM_FILE)
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /^\d{5,20}$/.test(line)),
);

if (nims.length === 0) {
   throw new Error(`Tidak ada NIM valid di ${NIM_FILE}. Lihat README.md untuk cara membuatnya.`);
}

if (VUS > nims.length) {
   throw new Error(
      `VUS (${VUS}) melebihi jumlah NIM (${nims.length}). Setiap VU harus memakai NIM berbeda agar KRS tidak saling bertabrakan.`,
   );
}

// ---------------------------------------------------------------------------
// Skenario dan ambang batas
// ---------------------------------------------------------------------------

export const options = {
   scenarios: {
      pengisian_krs: {
         executor: "ramping-vus",
         startVUs: 0,
         stages: [
            { duration: RAMP_UP, target: VUS },
            { duration: HOLD, target: VUS },
            { duration: RAMP_DOWN, target: 0 },
         ],
         gracefulRampDown: "30s",
      },
   },
   thresholds: {
      // Gagal = selain 200 dan 400. 400 adalah penolakan bisnis yang wajar (kelas penuh, bentrok, batas SKS).
      http_req_failed: ["rate<0.01"],
      "http_req_duration{endpoint:krs}": ["p(95)<1000"],
      "http_req_duration{endpoint:daftar_kelas}": ["p(95)<1000"],
      "http_req_duration{endpoint:tambah}": ["p(95)<2000"],
      "http_req_duration{endpoint:hapus}": ["p(95)<2000"],
      krs_rate_limited: ["count==0"],
      krs_server_error: ["count==0"],
      checks: ["rate>0.99"],
   },
};

http.setResponseCallback(http.expectedStatuses(200, 400));

// ---------------------------------------------------------------------------
// Metrik khusus
// ---------------------------------------------------------------------------

const tambahBerhasil = new Counter("krs_tambah_berhasil");
const tambahDitolak = new Counter("krs_tambah_ditolak");
const rateLimited = new Counter("krs_rate_limited");
const serverError = new Counter("krs_server_error");

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

const paramsFor = (nim, endpoint) => ({
   headers: {
      "x-load-test-nim": nim,
      "Content-Type": "application/json",
   },
   tags: { endpoint },
});

const catat = (res, endpoint) => {
   if (res.status === 429) rateLimited.add(1, { endpoint });
   if (res.status >= 500 || res.status === 0) serverError.add(1, { endpoint });
   return res;
};

const parseJson = (res) => {
   try {
      return res.json();
   } catch (error) {
      return null;
   }
};

const dataOf = (res) => {
   const body = parseJson(res);
   return body ? body.data : null;
};

const thinkTime = (min, max) => sleep(min + Math.random() * (max - min));

/** Kelompokkan pesan penolakan dari server agar terlihat di ringkasan k6. */
const alasanPenolakan = (message) => {
   const pesan = String(message || "").toLowerCase();

   if (pesan.includes("penuh")) return "kelas_penuh";
   if (pesan.includes("bentrok")) return "bentrok_jadwal";
   if (pesan.includes("sks")) return "batas_sks";
   if (pesan.includes("sudah ada") || pesan.includes("terdaftar")) return "mk_ganda";
   if (pesan.includes("diajukan")) return "krs_terkunci";
   return "lainnya";
};

/** Muat halaman: kondisi KRS dan daftar kelas secara paralel, seperti frontend. */
const bukaHalaman = (nim) => {
   const [resKrs, resDaftar] = http.batch([
      ["GET", `${BASE_URL}${ENDPOINT}`, null, paramsFor(nim, "krs")],
      ["GET", `${BASE_URL}${ENDPOINT}/daftar-kelas`, null, paramsFor(nim, "daftar_kelas")],
   ]);

   catat(resKrs, "krs");
   catat(resDaftar, "daftar_kelas");

   check(resKrs, { "kondisi KRS 200": (r) => r.status === 200 });
   check(resDaftar, { "daftar kelas 200": (r) => r.status === 200 });

   return {
      krs: resKrs.status === 200 ? dataOf(resKrs) : null,
      daftar: (resDaftar.status === 200 && dataOf(resDaftar)) || [],
   };
};

/**
 * Pilih 1..MAX_KELAS kelas acak tanpa mata kuliah ganda dan tanpa melewati sisa SKS.
 * Dengan peluang HOT_RATIO, kelas diambil dari 10 kelas teratas agar banyak VU berebut kelas yang sama.
 * Bentrok jadwal sengaja tidak dicek di sini; biar server yang menolak, seperti pada pengguna sungguhan.
 */
const pilihKelas = (daftar, sisaSks) => {
   const kandidat = daftar.slice();
   const target = 1 + Math.floor(Math.random() * MAX_KELAS);
   const terpilih = [];
   const matakuliah = new Set();
   let sks = 0;

   while (terpilih.length < target && kandidat.length > 0) {
      const batas = Math.random() < HOT_RATIO ? Math.min(10, kandidat.length) : kandidat.length;
      const [kelas] = kandidat.splice(Math.floor(Math.random() * batas), 1);
      const sksKelas = Number(kelas.matakuliah.sks) || 0;

      if (matakuliah.has(kelas.matakuliah.id) || sks + sksKelas > sisaSks) continue;

      terpilih.push(kelas);
      matakuliah.add(kelas.matakuliah.id);
      sks += sksKelas;
   }

   return terpilih;
};

const tambahKelas = (nim, kelas) => {
   const res = catat(
      http.post(`${BASE_URL}${ENDPOINT}`, JSON.stringify({ id_kelas_kuliah: kelas.map((item) => item.id) }), paramsFor(nim, "tambah")),
      "tambah",
   );

   check(res, { "tambah kelas 200/400": (r) => r.status === 200 || r.status === 400 });

   if (res.status === 200) {
      tambahBerhasil.add(1);
      return { berhasil: true, alasan: null };
   }

   const alasan = res.status === 400 ? alasanPenolakan((parseJson(res) || {}).message) : `http_${res.status}`;
   tambahDitolak.add(1, { alasan });

   return { berhasil: false, alasan };
};

// ---------------------------------------------------------------------------
// Pemeriksaan awal: pastikan service berjalan dalam mode LOAD_TEST_AUTH
// ---------------------------------------------------------------------------

export function setup() {
   const res = http.get(`${BASE_URL}${ENDPOINT}`, paramsFor(nims[0], "setup"));

   if (res.status === 401) {
      fail("Service menolak header x-load-test-nim (401). Jalankan service mahasiswa dengan LOAD_TEST_AUTH=true di staging.");
   }

   if (res.status !== 200) {
      fail(`Pemeriksaan awal gagal untuk NIM ${nims[0]}: HTTP ${res.status} ${res.body}`);
   }

   console.log(`Mulai uji beban: ${VUS} VU, ${nims.length} NIM, BASE_URL=${BASE_URL}, CLEANUP=${CLEANUP}, AJUKAN=${AJUKAN}`);
}

// ---------------------------------------------------------------------------
// Satu iterasi = satu sesi mahasiswa di halaman pengisian KRS
// ---------------------------------------------------------------------------

export default function () {
   // Setiap VU tetap memakai NIM yang sama sepanjang uji.
   const nim = nims[(exec.vu.idInTest - 1) % nims.length];

   let halaman = group("buka halaman", () => bukaHalaman(nim));

   if (!halaman.krs) {
      thinkTime(5, 10);
      return;
   }

   thinkTime(2, 5);

   if (!halaman.krs.bisa_diubah || halaman.krs.sisa_sks <= 0 || halaman.daftar.length === 0) {
      // KRS terkunci atau penuh: mahasiswa hanya melihat-lihat.
      thinkTime(5, 10);
      return;
   }

   const idKelasDitambahkan = [];

   group("tambah kelas", () => {
      let kelas = pilihKelas(halaman.daftar, halaman.krs.sisa_sks);
      if (kelas.length === 0) return;

      let hasil = tambahKelas(nim, kelas);

      // Seperti pengguna sungguhan: jika kelas sudah penuh, muat ulang daftar lalu coba sekali lagi.
      if (!hasil.berhasil && hasil.alasan === "kelas_penuh") {
         halaman = bukaHalaman(nim);
         thinkTime(1, 3);

         if (halaman.krs && halaman.krs.bisa_diubah) {
            kelas = pilihKelas(halaman.daftar, halaman.krs.sisa_sks);
            hasil = kelas.length > 0 ? tambahKelas(nim, kelas) : hasil;
         }
      }

      if (hasil.berhasil) {
         idKelasDitambahkan.push(...kelas.map((item) => item.id));
      }

      // Frontend memuat ulang kondisi KRS dan daftar kelas setelah menyimpan.
      halaman = bukaHalaman(nim);
   });

   thinkTime(3, 6);

   if (idKelasDitambahkan.length === 0 || !halaman.krs) {
      thinkTime(5, 10);
      return;
   }

   if (AJUKAN) {
      group("ajukan KRS", () => {
         const res = catat(http.put(`${BASE_URL}${ENDPOINT}/ajukan`, "{}", paramsFor(nim, "ajukan")), "ajukan");
         check(res, { "ajukan 200/400": (r) => r.status === 200 || r.status === 400 });
      });
   } else if (CLEANUP) {
      group("hapus kelas (bersih-bersih)", () => {
         const detail = (halaman.krs.kelas || []).filter((item) => idKelasDitambahkan.includes(item.id_kelas_kuliah));

         for (const item of detail) {
            const res = catat(http.del(`${BASE_URL}${ENDPOINT}/${item.id}`, null, paramsFor(nim, "hapus")), "hapus");
            check(res, { "hapus kelas 200": (r) => r.status === 200 });
         }

         bukaHalaman(nim);
      });
   }

   thinkTime(5, 10);
}
