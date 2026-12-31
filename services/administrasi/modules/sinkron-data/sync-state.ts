import { redis } from "../../helpers/redis/redis";
import { DAFTAR_REFERENSI, SUMBER_WILAYAH } from "./referensi";

/**
 * Status tiap sinkronisasi disimpan di Redis dan dibagi antara API dan worker.
 *
 * - Worker adalah satu-satunya penulis status selama proses berjalan.
 * - API hanya menulis status saat tidak ada proses yang berjalan (mulai, lanjutkan, batal saat dijeda),
 *   dan mengirim permintaan pause/cancel lewat key kontrol yang dibaca worker.
 */

export type SyncJobStatus = "idle" | "queued" | "processing" | "paused" | "completed" | "failed" | "cancelled";

export type SyncControl = "pause" | "cancel";

export type SyncJob = {
   status: SyncJobStatus;
   total_page: number;
   done_page: number;
   total_data: number;
   saved_data: number;
   failed_pages: number[];
   message: string | null;
   started_by: string | null;
   started_at: string | null;
   finished_at: string | null;
   /** App key yang sedang dipakai (disamarkan), urutannya, dan jumlah key di pool. */
   active_key: string | null;
   key_index: number;
   key_count: number;
   /** true jika semua key sedang kena rate limit dan proses sedang menunggu. */
   waiting_rate_limit: boolean;
   /** Kode dari sumber data yang tidak ada di SIAKAD, misalnya "prodi 99999". Barisnya dilewati. */
   tidak_dikenal: string[];
};

/** Lock dipegang worker yang sedang memproses; kedaluwarsa sendiri bila worker mati. */
export const LOCK_TTL_MS = 60_000;

export const createEmptyJob = (): SyncJob => ({
   status: "idle",
   total_page: 0,
   done_page: 0,
   total_data: 0,
   saved_data: 0,
   failed_pages: [],
   message: null,
   started_by: null,
   started_at: null,
   finished_at: null,
   active_key: null,
   key_index: 0,
   key_count: 0,
   waiting_rate_limit: false,
   tidak_dikenal: [],
});

const REFRESH_LOCK_SCRIPT = `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("pexpire", KEYS[1], ARGV[2]) else return 0 end`;
const RELEASE_LOCK_SCRIPT = `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end`;

/** `nama` menjadi bagian key Redis dan antrean RabbitMQ, jadi jangan diubah setelah dipakai. */
export const createSyncState = (nama: string) => {
   const JOB_KEY = `administrasi:sinkron-data:${nama}:job`;
   const DONE_PAGES_KEY = `administrasi:sinkron-data:${nama}:done-pages`;
   const CONTROL_KEY = `administrasi:sinkron-data:${nama}:control`;
   const LOCK_KEY = `administrasi:sinkron-data:${nama}:lock`;

   const readJob = async (): Promise<SyncJob> => {
      const saved = await redis.get(JOB_KEY);
      return saved ? { ...createEmptyJob(), ...(JSON.parse(saved) as Partial<SyncJob>) } : createEmptyJob();
   };

   const writeJob = async (job: SyncJob) => {
      await redis.set(JOB_KEY, JSON.stringify(job));
   };

   const readDonePages = async () => new Set((await redis.smembers(DONE_PAGES_KEY)).map(Number));

   const addDonePage = async (page: number) => {
      await redis.sadd(DONE_PAGES_KEY, page);
   };

   const clearDonePages = async () => {
      await redis.del(DONE_PAGES_KEY);
   };

   const readControl = async () => (await redis.get(CONTROL_KEY)) as SyncControl | null;

   const setControl = async (control: SyncControl) => {
      await redis.set(CONTROL_KEY, control);
   };

   const clearControl = async () => {
      await redis.del(CONTROL_KEY);
   };

   const acquireLock = async (token: string) => (await redis.set(LOCK_KEY, token, "PX", LOCK_TTL_MS, "NX")) === "OK";

   const isLocked = async () => (await redis.exists(LOCK_KEY)) === 1;

   const refreshLock = async (token: string) => (await redis.eval(REFRESH_LOCK_SCRIPT, 1, LOCK_KEY, token, LOCK_TTL_MS)) === 1;

   const releaseLock = async (token: string) => {
      await redis.eval(RELEASE_LOCK_SCRIPT, 1, LOCK_KEY, token);
   };

   return {
      nama,
      queue: `administrasi-sync-${nama}`,
      readJob,
      writeJob,
      readDonePages,
      addDonePage,
      clearDonePages,
      readControl,
      setControl,
      clearControl,
      acquireLock,
      isLocked,
      refreshLock,
      releaseLock,
   };
};

export type SyncState = ReturnType<typeof createSyncState>;

export const sekolahState = createSyncState("sekolah");
export const biodataState = createSyncState("biodata-mahasiswa");
export const riwayatPendidikanState = createSyncState("riwayat-pendidikan");
export const kurikulumProdiState = createSyncState("kurikulum-prodi");
export const mataKuliahState = createSyncState("mata-kuliah");
export const mataKuliahKurikulumState = createSyncState("mata-kuliah-kurikulum");
export const kelasKuliahState = createSyncState("kelas-kuliah");
export const jadwalKuliahState = createSyncState("jadwal-kuliah");
export const krsMahasiswaState = createSyncState("krs-mahasiswa");
export const kelulusanState = createSyncState("kelulusan");
export const tugasAkhirState = createSyncState("tugas-akhir");
export const nilaiMahasiswaState = createSyncState("nilai-mahasiswa");
export const kurikulumMahasiswaState = createSyncState("kurikulum-mahasiswa");
export const statusSemesterState = createSyncState("status-semester");
export const universitasLuarState = createSyncState("universitas-luar");
export const prodiLuarState = createSyncState("prodi-luar");

/** Tiap tabel referensi disinkronkan sendiri-sendiri. */
export const daftarSinkronReferensi = [...DAFTAR_REFERENSI, SUMBER_WILAYAH].map((sumber) => {
   const slug = sumber.tabel.replaceAll("_", "-");

   return {
      sumber,
      path: `/referensi/${slug}`,
      label: sumber.tabel === "jenjang_pend" ? "jenjang pendidikan" : sumber.tabel.replaceAll("_", " "),
      state: createSyncState(`referensi-${slug}`),
   };
});

export type SinkronReferensi = (typeof daftarSinkronReferensi)[number];
