import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { redis } from "../helpers/redis/redis";
import { createEmptyJob, type SyncJob } from "../modules/sinkron-data/sync-state";
import { pesanSelesai, TugasAkhirSyncRun } from "./sinkron-tugas-akhir.worker";

const fetchAsli = globalThis.fetch;
let mata: { mockRestore: () => void }[];
let permintaan: string[];
let gagal: string | null;

/** NIM 1 selesai, NIM 2 sudah punya TA, NIM 3 aktif dengan tahap di aturan berlaku, NIM 4 aktif tanpa tahap itu, NIM 5 tidak dikenal. */
const data: Record<string, object[]> = {
   "tugas-akhir": [1, 2, 3, 4, 5].map((nim) => ({
      id_tugas_akhir: nim,
      nim: String(nim),
      id_jenis_tugas_akhir: "S",
      judul: `Judul ${nim}`,
      tanggal_pengajuan: "2026-02-01",
      tanggal_mulai: "2026-02-01",
      dosen_pembimbing: "1. 11 - A | 2. 22 - B",
      id_periode_selesai: "20252",
      id_status: nim === 3 || nim === 4 ? "A" : "S",
      nama_tahap: nim === 3 ? "Pelaksanaan Skripsi" : nim === 4 ? "Pengerjaan Skripsi" : "Lulus Skripsi",
   })),
   "ujian-tugas-akhir": [
      { id_tugas_akhir: 1, id_ruang: "R1", waktu_mulai_ujian: "09:30:00", tahap: "Lulus Skripsi", dosen_penguji: "1. 33 - C" },
      { id_tugas_akhir: 1, id_ruang: "R1", waktu_mulai_ujian: "10:00:00", tahap: "Sidang Skripsi", dosen_penguji: "1. 44 - D" },
      { id_tugas_akhir: 1, id_ruang: "TIDAK-ADA", dosen_penguji: "1. 55 - E" },
   ],
};

beforeEach(() => {
   mata = [
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "sadd").mockImplementation((async () => 1) as never),
   ];
   permintaan = [];
   gagal = null;
   globalThis.fetch = (async (url: URL) => {
      const jenis = url.pathname.split("/").at(-1) as string;
      const id_periode = url.searchParams.get("f-id_periode_mulai") ?? url.searchParams.get("f-id_periode_mulai_tugas_akhir");
      permintaan.push(`${jenis} ${id_periode}`);
      if (permintaan.at(-1) === gagal) return new Response("{}", { status: 500 });

      const isi = id_periode === "20252" ? data[jenis] : [];
      return Response.json({
         meta: { total: isi.length, current_page: 1, per_page: 100, last_page: 1 },
         data: isi.map((attributes, id) => ({ id: String(id), attributes })),
      });
   }) as unknown as typeof fetch;
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
   globalThis.fetch = fetchAsli;
});

type Baris = Record<string, unknown> & { id: string };

const buatPrisma = () => {
   const isi: Record<string, Baris[]> = {
      tugas_akhir: [{ id: "lama", id_riwayat_pendidikan: "m2", judul: "Milik SIAKAD" }],
      dosen_pembimbing_ta: [],
      jadwal_ujian_ta: [],
      dosen_penguji_ta: [],
      aturan_tugas_akhir: [{ id: "berlaku", level: "UNIVERSITAS", id_periode: 20252, id_jenis_aktivitas_mahasiswa: 22 }],
      tahap_tugas_akhir: [{ id: "t1", nama: "Pelaksanaan Skripsi" }],
      tahap_aturan_tugas_akhir: [
         { id: "tb1", id_aturan_tugas_akhir: "berlaku", id_tahap_tugas_akhir: "t1", urutan: 1, apakah_ujian: "TIDAK" },
      ],
   };
   const transaksi: unknown[] = [];
   const tambah = (nama: string, data: object[]) => {
      const baru = data.map((item, index) => ({ id: `${nama}-${isi[nama].length + index}`, ...item }));
      isi[nama].push(...baru);
      return baru;
   };
   const tabel = (nama: string) => ({
      findMany: async () => isi[nama],
      create: async ({ data }: { data: object }) => tambah(nama, [data])[0],
      createMany: async ({ data }: { data: object[] }) => ({ count: tambah(nama, data).length }),
      createManyAndReturn: async ({ data }: { data: object[] }) => tambah(nama, data),
   });
   const tahapDari = (id: unknown) =>
      isi.tahap_aturan_tugas_akhir
         .filter((item) => item.id_aturan_tugas_akhir === id)
         .map((item) => ({ ...item, tahap_tugas_akhir: isi.tahap_tugas_akhir.find((t) => t.id === item.id_tahap_tugas_akhir) }));
   const dasar = {
      ...Object.fromEntries(Object.keys(isi).map((nama) => [nama, tabel(nama)])),
      $queryRaw: async () => [{ app_key: "key-a", secret_key: "s" }],
      periode: { findMany: async () => [{ id_periode: 20252 }, { id_periode: 19801 }] },
      ruang_kuliah: { findMany: async () => [{ id: "ruang-1", kode: "R1" }] },
      // Plugin Prisma mengubah Date hasil query menjadi teks ISO.
      slot_waktu: { findMany: async () => [{ id: "s1", waktu: "1970-01-01T09:30:00.000Z" }] },
      jenis_pertemuan: { findMany: async () => [{ id: "k", nama: "Kuliah" }] },
      riwayat_pendidikan: {
         findMany: async ({ where }: { where: { nim: { in: string[] } } }) =>
            where.nim.in
               .filter((nim) => nim !== "5")
               .map((nim) => ({
                  id: `m${nim}`,
                  nim,
                  id_prodi: "p",
                  program_studi: { id_fakultas: "f" },
                  _count: { tugas_akhir: isi.tugas_akhir.filter((item) => item.id_riwayat_pendidikan === `m${nim}`).length },
               })),
      },
      tahap_aturan_tugas_akhir: {
         ...tabel("tahap_aturan_tugas_akhir"),
         findMany: async ({ where }: { where: { id_aturan_tugas_akhir: string } }) => tahapDari(where.id_aturan_tugas_akhir),
      },
      aturan_tugas_akhir: {
         ...tabel("aturan_tugas_akhir"),
         findMany: async ({ where }: { where: { id_periode: { not: number } } }) =>
            isi.aturan_tugas_akhir
               .filter((item) => item.id_periode !== where.id_periode.not)
               .map((item) => ({ ...item, tahap_aturan_tugas_akhir: tahapDari(item.id) })),
         findFirst: async ({ where }: { where: { id_periode: number } }) =>
            isi.aturan_tugas_akhir.find((item) => item.id_periode === where.id_periode) ?? null,
      },
   };
   const prisma = {
      ...dasar,
      $transaction: async (kerja: (tx: unknown) => unknown, opsi: unknown) => {
         transaksi.push(opsi);
         return await kerja(dasar);
      },
   };
   return { prisma, isi, transaksi };
};

const jalankan = async (prisma: unknown, job: SyncJob, donePages = new Set<number>()) =>
   await new TugasAkhirSyncRun(
      prisma as never,
      { warn: () => {}, error: () => {}, info: () => {} } as never,
      new AbortController().signal,
      job,
      donePages,
      { jedaRequestMs: 0, jedaGagalMs: 0 },
   ).run();

test("TA yang belum ada ditambah dengan aturan yang tepat, dan diulang tidak menulis apa pun", async () => {
   const { prisma, isi, transaksi } = buatPrisma();
   const job = createEmptyJob();
   await jalankan(prisma, job);

   expect(permintaan).toEqual(["tugas-akhir 20252", "ujian-tugas-akhir 20252", "tugas-akhir 19801"]);
   const lama = isi.aturan_tugas_akhir.find((item) => item.id_periode === 19801);
   const milik = (id: string) => isi.tugas_akhir.filter((item) => item.id_riwayat_pendidikan === id);
   expect(isi.aturan_tugas_akhir).toHaveLength(2);
   expect(milik("m1")).toMatchObject([{ status: "SELESAI", topik: "-", id_aturan_tugas_akhir: lama?.id, id_periode_selesai: 20252 }]);
   expect(milik("m2")).toEqual([{ id: "lama", id_riwayat_pendidikan: "m2", judul: "Milik SIAKAD" }]);
   expect(milik("m3")).toMatchObject([{ status: "AKTIF", id_aturan_tugas_akhir: "berlaku", id_tahap_aturan_tugas_akhir: "tb1" }]);
   expect(milik("m4")).toMatchObject([{ status: "AKTIF", id_aturan_tugas_akhir: lama?.id, id_periode_selesai: null }]);
   expect(isi.tugas_akhir.every((item) => item.id === "lama" || item.id_tahap_aturan_tugas_akhir)).toBe(true);
   expect(isi.dosen_pembimbing_ta).toHaveLength(6);

   expect(isi.jadwal_ujian_ta).toMatchObject([
      { id_ruang_kuliah: "ruang-1", waktu_mulai: "s1" },
      { id_ruang_kuliah: "ruang-1", waktu_mulai: null },
   ]);
   expect(isi.dosen_penguji_ta.map(({ nip, id_jadwal_ujian_ta }) => [nip, id_jadwal_ujian_ta])).toEqual([
      ["33", isi.jadwal_ujian_ta[0].id],
      ["44", isi.jadwal_ujian_ta[1].id],
   ]);
   expect(transaksi).toEqual([{ timeout: 60_000 }]);
   expect(job).toMatchObject({ done_page: 2, saved_data: 5, failed_pages: [] });
   expect(job.tidak_dikenal).toEqual([
      "1 NIM periode 20252 tidak ada di SIAKAD",
      "1 sidang periode 20252 dengan ruang yang belum ada di SIAKAD",
   ]);

   const ulang = createEmptyJob();
   await jalankan(prisma, ulang);
   expect(ulang.saved_data).toBe(0);
   expect(isi.aturan_tugas_akhir).toHaveLength(2);
});

test("periode yang data sidangnya gagal diunduh tidak disimpan dan diulang saat dilanjutkan", async () => {
   const { prisma, isi } = buatPrisma();
   const job = createEmptyJob();
   const donePages = new Set<number>();
   gagal = "ujian-tugas-akhir 20252";
   await jalankan(prisma, job, donePages);
   expect(job.failed_pages).toEqual([20252]);
   expect(isi.tugas_akhir).toHaveLength(1);

   gagal = null;
   await jalankan(prisma, job, donePages);
   expect(job).toMatchObject({ done_page: 2, failed_pages: [], saved_data: 5 });
});

test("pesan selesai menyebut data yang dilewati", () => {
   const job = createEmptyJob();
   expect(pesanSelesai(job)).toBe("Tidak ada tugas akhir baru");
   expect(pesanSelesai({ ...job, saved_data: 1200, tidak_dikenal: ["1 TA ganda periode 20252"] })).toBe(
      "1.200 tugas akhir dan jadwal sidang ditambahkan. Dilewati: 1 TA ganda periode 20252",
   );
});
