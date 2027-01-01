import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import Fastify from "fastify";
import { redis } from "../../../../helpers/redis/redis";
import ajvCompilerPlugin from "../../../../middleware/ajv-compiler";

const id = (angka: number) => `${String(angka).repeat(8)}-1111-4111-8111-111111111111`;

const MAHASISWA = id(1);
const MAHASISWA_TANPA_ATURAN = id(2);
const TA = id(3);
const ATURAN_LAMA = id(4);
const ATURAN_BARU = id(5);
const ATURAN_TESIS = id(6);
const TAHAP_LAMA = id(7);
const TAHAP_BARU = id(8);
const TAHAP_TESIS = id(9);
const PRODI = "aaaaaaaa-1111-4111-8111-111111111111";
const FAKULTAS = "bbbbbbbb-1111-4111-8111-111111111111";

const PREFIX = "/daftar";

const SKRIPSI = 2;
const TESIS = 3;

/** Aturan tesis sengaja paling baru: pencarian tanpa jenis aktivitas akan keliru memilihnya. */
const ATURAN = [
   { id: ATURAN_LAMA, level: "UNIVERSITAS", id_periode: 20241, id_jenis_aktivitas_mahasiswa: SKRIPSI },
   { id: ATURAN_BARU, level: "UNIVERSITAS", id_periode: 20252, id_jenis_aktivitas_mahasiswa: SKRIPSI },
   { id: ATURAN_TESIS, level: "UNIVERSITAS", id_periode: 20261, id_jenis_aktivitas_mahasiswa: TESIS },
];

const TAHAP = [
   { id: TAHAP_LAMA, id_aturan_tugas_akhir: ATURAN_LAMA, urutan: 1, tahap_tugas_akhir: { nama: "Sidang lama" } },
   { id: TAHAP_BARU, id_aturan_tugas_akhir: ATURAN_BARU, urutan: 1, tahap_tugas_akhir: { nama: "Sidang baru" } },
   { id: TAHAP_TESIS, id_aturan_tugas_akhir: ATURAN_TESIS, urutan: 1, tahap_tugas_akhir: { nama: "Sidang tesis" } },
];

type Baris = Record<string, unknown>;
type Opsi = { where: Baris; data: Baris };

const cocok = (baris: Baris, where: Baris) => Object.entries(where).every(([kunci, nilai]) => baris[kunci] === nilai);

let mata: { mockRestore: () => void }[];

beforeEach(() => {
   mata = [
      spyOn(redis, "get").mockImplementation((async () => null) as never),
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "scanStream").mockImplementation((() => []) as never),
   ];
});

afterEach(() => mata.forEach((item) => item.mockRestore()));

/** Modul Google Drive menolak dimuat tanpa konfigurasi, sedangkan tes ini tidak memakainya (CI tidak punya kuncinya). */
const muatController = async () => {
   const kosong = ["GOOGLE_DRIVE_KEY_FILE", "GOOGLE_DRIVE_FOLDER_ID"].filter((nama) => !process.env[nama]);

   for (const nama of kosong) process.env[nama] = "tes";
   try {
      return (await import("./controller")).perkuliahanDataTugasAkhirDaftarController;
   } finally {
      for (const nama of kosong) delete process.env[nama];
   }
};

const siapkan = async () => {
   const tersimpan: Baris[] = [];
   const simpan = async ({ data }: Opsi) => (tersimpan.push(data), { id: TA });
   const prisma = {
      riwayat_pendidikan: {
         findUnique: async ({ where }: Opsi) => ({
            id_prodi: PRODI,
            program_studi: {
               id_fakultas: FAKULTAS,
               informasi_akademik_program_studi: {
                  id_jenis_aktivitas_mahasiswa: where.id === MAHASISWA ? SKRIPSI : null,
               },
            },
         }),
      },
      aturan_tugas_akhir: {
         findFirst: async ({ where }: Opsi) =>
            ATURAN.filter((item) => cocok(item, where)).sort((a, b) => b.id_periode - a.id_periode)[0] ?? null,
      },
      tahap_aturan_tugas_akhir: {
         findMany: async ({ where }: Opsi) => TAHAP.filter((item) => cocok(item, where)),
         findFirst: async ({ where }: Opsi) => TAHAP.find((item) => cocok(item, where)) ?? null,
      },
      tugas_akhir: {
         findUnique: async ({ where }: Opsi) => (where.id === TA ? { id: TA, id_aturan_tugas_akhir: ATURAN_LAMA } : null),
         create: simpan,
         update: simpan,
      },
      jadwal_ujian_ta: { create: simpan },
      dosen_penguji_ta: { findMany: async () => [], deleteMany: async () => ({ count: 0 }), upsert: async () => ({}) },
      $transaction: async (isi: unknown) => (typeof isi === "function" ? await isi(prisma) : isi),
   };

   const app = Fastify();
   await app.register(ajvCompilerPlugin);
   app.decorate("prisma", prisma as never);
   await app.register(await muatController(), { prefix: PREFIX });

   return { app, tersimpan };
};

const isian = (id_tahap_aturan_tugas_akhir: string, id_riwayat_pendidikan = MAHASISWA) => ({
   id_riwayat_pendidikan,
   judul: "Judul",
   topik: "Topik",
   tanggal_pengajuan: "2026-09-01",
   tanggal_mulai: "2026-09-01",
   id_periode_mulai: 20261,
   id_tahap_aturan_tugas_akhir,
   status: "AKTIF",
});

const jadwal = (id_tahap_aturan_tugas_akhir: string) => ({
   id_tugas_akhir: TA,
   tanggal_ujian: "2026-10-01",
   id_tahap_aturan_tugas_akhir,
   jenis_ruangan: "DARING",
   url_ujian: "https://contoh.test/ujian",
   mengulang: "TIDAK",
   waktu_mulai: id(1),
   waktu_selesai: id(2),
   dosen_penguji: [{ nip: "1", nama: "Penguji", penguji_ke: 1 }],
});

const namaTahap = (isi: { data: { nama: string }[] }) => isi.data.map((item) => item.nama);

test("pilihan tahap mahasiswa baru berasal dari aturan jenis aktivitas prodinya", async () => {
   const { app } = await siapkan();
   const res = await app.inject(`${PREFIX}/options-form-tahap?id_riwayat_pendidikan=${MAHASISWA}`);

   expect(res.statusCode).toBe(200);
   expect(namaTahap(res.json())).toEqual(["Sidang baru"]);
});

test("pilihan tahap saat mengubah berasal dari aturan yang melekat, bukan yang terbaru", async () => {
   const { app } = await siapkan();
   const res = await app.inject(`${PREFIX}/options-form-tahap?id_tugas_akhir=${TA}`);

   expect(res.statusCode).toBe(200);
   expect(namaTahap(res.json())).toEqual(["Sidang lama"]);
});

test("pilihan tahap kosong bila jenis aktivitas prodi belum diatur", async () => {
   const { app } = await siapkan();
   const res = await app.inject(`${PREFIX}/options-form-tahap?id_riwayat_pendidikan=${MAHASISWA_TANPA_ATURAN}`);

   expect(res.statusCode).toBe(200);
   expect(res.json().data).toEqual([]);
});

test("pilihan tahap wajib menyebut mahasiswa atau tugas akhir", async () => {
   const { app } = await siapkan();

   expect((await app.inject(`${PREFIX}/options-form-tahap`)).statusCode).toBe(400);
});

test("menambah menolak tahap dari aturan lain", async () => {
   const { app, tersimpan } = await siapkan();
   const res = await app.inject({ method: "POST", url: PREFIX, payload: isian(TAHAP_TESIS) });

   expect(res.statusCode).toBe(400);
   expect(res.json().errors).toHaveProperty("id_tahap_aturan_tugas_akhir");
   expect(tersimpan).toEqual([]);
});

test("menambah menyimpan tahap beserta aturannya", async () => {
   const { app, tersimpan } = await siapkan();
   const res = await app.inject({ method: "POST", url: PREFIX, payload: isian(TAHAP_BARU) });

   expect(res.statusCode).toBe(200);
   expect(tersimpan).toMatchObject([{ id_tahap_aturan_tugas_akhir: TAHAP_BARU, id_aturan_tugas_akhir: ATURAN_BARU }]);
});

test("menambah ditolak dengan pesan bila aturan belum diatur", async () => {
   const { app, tersimpan } = await siapkan();
   const res = await app.inject({ method: "POST", url: PREFIX, payload: isian(TAHAP_BARU, MAHASISWA_TANPA_ATURAN) });

   expect(res.statusCode).toBe(400);
   expect(res.json().errors).toHaveProperty("id_riwayat_pendidikan");
   expect(tersimpan).toEqual([]);
});

test("mengubah menolak tahap dari aturan terbaru bila tugas akhir memakai aturan lama", async () => {
   const { app, tersimpan } = await siapkan();
   const res = await app.inject({ method: "PUT", url: `${PREFIX}/${TA}`, payload: isian(TAHAP_BARU) });

   expect(res.statusCode).toBe(400);
   expect(res.json().errors).toHaveProperty("id_tahap_aturan_tugas_akhir");
   expect(tersimpan).toEqual([]);
});

test("mengubah menerima tahap dari aturan yang melekat", async () => {
   const { app, tersimpan } = await siapkan();
   const res = await app.inject({ method: "PUT", url: `${PREFIX}/${TA}`, payload: isian(TAHAP_LAMA) });

   expect(res.statusCode).toBe(200);
   expect(tersimpan).toMatchObject([{ id_tahap_aturan_tugas_akhir: TAHAP_LAMA }]);
});

test("mengubah tugas akhir yang tidak ada dijawab 404", async () => {
   const { app } = await siapkan();

   expect((await app.inject({ method: "PUT", url: `${PREFIX}/${id(9)}`, payload: isian(TAHAP_LAMA) })).statusCode).toBe(404);
});

test("jadwal ujian hanya menerima tahap dari aturan tugas akhir itu", async () => {
   const { app, tersimpan } = await siapkan();
   const buat = async (tahap: string) =>
      (await app.inject({ method: "POST", url: `${PREFIX}/jadwal-ujian`, payload: jadwal(tahap) })).statusCode;

   expect(await buat(TAHAP_BARU)).toBe(400);
   expect(tersimpan).toEqual([]);
   expect(await buat(TAHAP_LAMA)).toBe(200);
   expect(tersimpan).toHaveLength(1);
});
