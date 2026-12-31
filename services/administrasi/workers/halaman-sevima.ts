import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { getAllSevimaCredentials, maskAppKey, SevimaKeyPool, sevimaGet, type SevimaListResponse } from "../helpers/sevima";
import type { SyncJob, SyncState } from "../modules/sinkron-data/sync-state";
import { sleep, SyncPausedError } from "./sync-runner";

const CONCURRENCY = 4;
const RATE_LIMIT_DELAY_MS = 20_000;
const MAX_RETRY = 30;
/**
 * Jeda minimal antar request ke Sevima untuk semua worker dan semua key.
 * Rotasi key hanya mengatasi 429 per key; firewall Sevima tetap membatasi per IP
 * dan membalas 405 "Human Verification" bila request terlalu rapat.
 */
const MIN_REQUEST_INTERVAL_MS = 1000;
/** Lama menunggu setelah IP diblokir firewall Sevima sebelum mencoba lagi. */
const FIREWALL_BLOCK_DELAY_MS = 5 * 60_000;
/** Setelah sekian kali blokir berturut-turut, sinkronisasi dijeda agar IP tidak terus dipukul. */
const MAX_FIREWALL_BLOCKS = 6;

const isFirewallBlock = (status: number, error: string | null) => status === 405 || (error?.includes("Human Verification") ?? false);

type OpsiPengambil = {
   prisma: PrismaClient;
   job: SyncJob;
   signal: AbortSignal;
   logger: FastifyBaseLogger;
   label: string;
   persist: () => Promise<void>;
   jedaRequestMs?: number;
   /** Batas request gagal (bukan rate limit atau blokir) sebelum menyerah. */
   maksGagal?: number;
   jedaGagalMs?: number;
};

type OpsiHalaman = {
   state: SyncState;
   job: SyncJob;
   donePages: Set<number>;
   signal: AbortSignal;
   persist: () => Promise<void>;
};

type Opsi<T> = OpsiPengambil &
   OpsiHalaman & {
      /** Endpoint daftar Sevima, misalnya "sekolah". */
      endpoint: string;
      /** Menyimpan isi satu halaman beserta `id` tiap barisnya, lalu mengembalikan jumlah data tersimpan. */
      simpanHalaman: (data: T[]) => Promise<number>;
   };

/** `selesai: false` berarti halaman gagal dan dicoba lagi saat dilanjutkan. */
export type PengambilSevima = Awaited<ReturnType<typeof buatPengambilSevima>>;

export type HasilHalaman = { tersimpan: number; selesai: boolean };

/** Dipakai bersama oleh semua sinkron Sevima di proses ini, karena batas dan blokir Sevima berlaku per IP. */
const gerbang = { nextRequestAt: 0, blockedUntil: 0 };

/** Memberi slot berjarak MIN_REQUEST_INTERVAL_MS dan menahan semua worker saat IP diblokir. */
const tungguGiliran = async ({ signal, jedaRequestMs = MIN_REQUEST_INTERVAL_MS }: OpsiPengambil) => {
   const now = Date.now();
   const slot = Math.max(now, gerbang.nextRequestAt, gerbang.blockedUntil);
   gerbang.nextRequestAt = slot + jedaRequestMs;
   if (slot > now) await sleep(slot - now, signal);
};

/**
 * Membuat fungsi pengambil data Sevima yang mengurus pergantian key, rate limit, blokir firewall, dan percobaan ulang.
 * Hasil `null` berarti dibatalkan atau tetap gagal; 404 dikembalikan sebagai "tidak-ada".
 */
export const buatPengambilSevima = async (opsi: OpsiPengambil) => {
   const { prisma, job, signal, logger, label, persist, maksGagal = MAX_RETRY, jedaGagalMs = 2000 } = opsi;
   let consecutiveBlocks = 0;

   const pool = new SevimaKeyPool(await getAllSevimaCredentials(prisma));
   job.key_count = pool.size;
   job.key_index = 0;
   job.active_key = null;
   job.waiting_rate_limit = false;

   return async <T>(endpoint: string, query: Record<string, string | number> = {}): Promise<SevimaListResponse<T> | "tidak-ada" | null> => {
      let gagal = 0;

      for (let attempt = 1; attempt <= MAX_RETRY && gagal < maksGagal && !signal.aborted; attempt++) {
         const key = pool.acquire();

         if (key.type === "exhausted") {
            throw new Error("Semua key Sevima di tabel api_sevima_key ditolak (401/403)");
         }

         if (key.type === "wait") {
            // Semua key sedang kena rate limit: tunggu key yang paling cepat pulih.
            job.waiting_rate_limit = true;
            await sleep(key.ms, signal);
            continue;
         }

         job.waiting_rate_limit = false;
         if (job.key_index !== key.index + 1) {
            job.active_key = maskAppKey(key.credentials.app_key);
            job.key_index = key.index + 1;
            void persist();
         }

         await tungguGiliran(opsi);
         if (signal.aborted) return null;

         try {
            const result = await sevimaGet<SevimaListResponse<T>>(key.credentials, endpoint, query, signal);

            if (result.data) {
               consecutiveBlocks = 0;
               if (job.message) {
                  job.message = null;
                  void persist();
               }
               return result.data;
            }

            if (isFirewallBlock(result.status, result.error)) {
               // Blokir berlaku per IP: semua worker ikut menunggu, dan percobaan ini tidak dihitung.
               attempt--;
               if (Date.now() >= gerbang.blockedUntil) {
                  consecutiveBlocks++;
                  if (consecutiveBlocks > MAX_FIREWALL_BLOCKS) {
                     throw new SyncPausedError(
                        "IP diblokir firewall Sevima (Human Verification) terlalu lama. Sinkronisasi dijeda; lanjutkan nanti.",
                     );
                  }
                  gerbang.blockedUntil = Date.now() + FIREWALL_BLOCK_DELAY_MS;
                  job.message = `IP diblokir firewall Sevima (Human Verification). Menunggu ${FIREWALL_BLOCK_DELAY_MS / 60_000} menit sebelum mencoba lagi (${consecutiveBlocks}/${MAX_FIREWALL_BLOCKS}).`;
                  void persist();
                  logger.warn(
                     { endpoint, ...query, status: result.status, until: new Date(gerbang.blockedUntil) },
                     `sinkron ${label}: IP diblokir firewall Sevima`,
                  );
               }
               continue;
            }

            if (result.status === 429) {
               pool.markRateLimited(key.index, RATE_LIMIT_DELAY_MS);
               if (pool.size > 1) {
                  logger.info(
                     { endpoint, ...query, app_key: maskAppKey(key.credentials.app_key) },
                     `sinkron ${label}: key kena 429, pindah key`,
                  );
               }
               continue;
            }

            if (result.status === 401 || result.status === 403) {
               pool.markInvalid(key.index);
               logger.warn(
                  { endpoint, ...query, status: result.status, app_key: maskAppKey(key.credentials.app_key), error: result.error },
                  `sinkron ${label}: key ditolak, tidak dipakai lagi`,
               );
               continue;
            }

            if (result.status === 404) return "tidak-ada";

            logger.warn({ endpoint, ...query, status: result.status, error: result.error }, `sinkron ${label}: request gagal`);
            await sleep(jedaGagalMs * ++gagal, signal);
         } catch (error) {
            if (error instanceof SyncPausedError) throw error;
            if (signal.aborted) return null;
            logger.warn({ endpoint, ...query, error: (error as Error).message }, `sinkron ${label}: request error`);
            await sleep(jedaGagalMs * ++gagal, signal);
         }
      }

      return null;
   };
};

const catatHalaman = async ({ state, job, donePages, persist }: OpsiHalaman, page: number, tersimpan: number) => {
   job.saved_data += tersimpan;
   donePages.add(page);
   job.done_page = donePages.size;
   await state.addDonePage(page);
   await persist();
};

/**
 * Mengerjakan semua halaman yang belum selesai. `job.total_page` harus sudah terisi.
 * `daftar` dipakai bila satu langkah bukan nomor halaman, misalnya kode periode.
 */
export const kerjakanHalaman = async (
   opsi: OpsiHalaman,
   paralel: number,
   kerjakan: (page: number) => Promise<HasilHalaman>,
   daftar: number[] = Array.from({ length: opsi.job.total_page }, (_, index) => index + 1),
) => {
   const { job, donePages, signal, persist } = opsi;

   // Progres versi lama bisa memakai satuan lain, misalnya nomor halaman sebelum diganti menjadi periode.
   const dikenal = new Set(daftar);
   for (const page of donePages) if (!dikenal.has(page)) donePages.delete(page);
   job.done_page = donePages.size;

   // Halaman yang gagal pada putaran sebelumnya ikut dicoba lagi saat resume.
   job.failed_pages = [];
   await persist();
   const queue = daftar.filter((page) => !donePages.has(page));

   const workers = Array.from({ length: paralel }, async () => {
      while (!signal.aborted && queue.length > 0) {
         const page = queue.shift() as number;
         const { tersimpan, selesai } = await kerjakan(page);

         if (selesai) {
            await catatHalaman(opsi, page, tersimpan);
         } else {
            job.saved_data += tersimpan;
            if (!signal.aborted) job.failed_pages.push(page);
         }
      }
   });

   await Promise.all(workers);
};

/** Mengunduh semua halaman satu periode. Mengembalikan `false` bila dibatalkan atau ada halaman yang gagal. */
export const unduhPeriode = async <T>(
   ambil: PengambilSevima,
   signal: AbortSignal,
   endpoint: string,
   id_periode: number,
   olah: (data: T[]) => void | Promise<void>,
   saringan = "f-id_periode",
) => {
   const kerjakan = async (page: number) => {
      const hasil = await ambil<T>(endpoint, { [saringan]: id_periode, page });
      if (!hasil || hasil === "tidak-ada") return 0;

      await olah(hasil.data.map((item) => ({ ...item.attributes, id: item.id })));
      return Math.max(hasil.meta.last_page, 1);
   };

   const jumlahHalaman = await kerjakan(1);
   if (jumlahHalaman === 0) return false;

   let berhasil = true;
   const antrean = Array.from({ length: jumlahHalaman - 1 }, (_, index) => index + 2);
   await Promise.all(
      Array.from({ length: CONCURRENCY }, async () => {
         for (let page = antrean.shift(); page && berhasil && !signal.aborted; page = antrean.shift()) {
            if ((await kerjakan(page)) === 0) berhasil = false;
         }
      }),
   );

   return berhasil && !signal.aborted;
};

/** Sama dengan isi satu halaman Sevima, jadi satu kelompok NIM cukup satu request. */
const MAHASISWA_PER_REQUEST = 100;

/**
 * Mengambil perwalian sekelompok NIM; `null` bila gagal.
 * Halaman `perwalian` tidak ditelusuri berurutan: urutannya berubah-ubah sehingga ada mahasiswa yang terlewat.
 */
export const ambilPerwalian = async <T>(ambil: PengambilSevima, id_periode: number, daftarNim: string[]) => {
   const hasil = await ambil<T>("perwalian", { "f-id_periode": id_periode, "f-nim-in": daftarNim.join(",") });
   return !hasil || hasil === "tidak-ada" ? null : hasil.data.map((item) => item.attributes);
};

/** Mengerjakan NIM per kelompok sesuai urutan daftar. Kelompok lain tetap dikerjakan bila ada yang gagal; hasilnya `true` bila semuanya selesai. */
export const kerjakanPerKelompokNim = async (
   daftarNim: string[],
   signal: AbortSignal,
   kerjakan: (kelompok: string[]) => Promise<boolean>,
) => {
   const antrean = [...daftarNim];
   let selesai = true;
   await Promise.all(
      Array.from({ length: CONCURRENCY }, async () => {
         while (antrean.length > 0 && !signal.aborted) {
            if (!(await kerjakan(antrean.splice(0, MAHASISWA_PER_REQUEST)))) selesai = false;
         }
      }),
   );

   return selesai && !signal.aborted;
};

/** Mengunduh dan menyimpan semua halaman yang belum selesai dari satu endpoint daftar Sevima. */
export const prosesSemuaHalamanSevima = async <T>(opsi: Opsi<T>) => {
   const { job, signal, endpoint, simpanHalaman } = opsi;
   const ambil = await buatPengambilSevima(opsi);

   const ambilHalaman = async (page: number) => {
      const hasil = await ambil<T>(endpoint, { page });
      return hasil === "tidak-ada" ? null : hasil;
   };
   const simpan = (data: SevimaListResponse<T>["data"]) => simpanHalaman(data.map((item) => ({ ...item.attributes, id: item.id })));

   if (job.total_page === 0) {
      const firstPage = await ambilHalaman(1);
      if (!firstPage) {
         if (signal.aborted) return;
         throw new Error("Gagal mengambil halaman pertama dari Sevima");
      }

      job.total_page = firstPage.meta.last_page;
      job.total_data = firstPage.meta.total;
      await catatHalaman(opsi, 1, await simpan(firstPage.data));
   }

   await kerjakanHalaman(opsi, CONCURRENCY, async (page) => {
      const hasil = await ambilHalaman(page);
      return hasil ? { tersimpan: await simpan(hasil.data), selesai: true } : { tersimpan: 0, selesai: false };
   });
};
