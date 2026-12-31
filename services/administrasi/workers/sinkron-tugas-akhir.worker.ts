import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { getReferensiJadwalRepository } from "../modules/sinkron-data/jadwal-kuliah.repository";
import { kunciNama } from "../modules/sinkron-data/kelulusan";
import { getDaftarPeriodeRepository } from "../modules/sinkron-data/kelulusan.repository";
import { tugasAkhirState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { petakanTugasAkhir, type SevimaTugasAkhir, type SevimaUjianTugasAkhir, type TugasAkhir } from "../modules/sinkron-data/tugas-akhir";
import {
   getAturanBerlakuRepository,
   getMahasiswaTaRepository,
   siapkanAturanLamaRepository,
   simpanTugasAkhirRepository,
   type Aturan,
   type BarisTugasAkhir,
} from "../modules/sinkron-data/tugas-akhir.repository";
import { buatPengambilSevima, kerjakanHalaman, unduhPeriode, type HasilHalaman, type PengambilSevima } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "tugas akhir";
const TA_PER_SIMPAN = 200;

type Bersama = {
   ambil: PengambilSevima;
   periodeDikenal: Set<number>;
   periodeLama: number;
   ruang: Map<string, string>;
   slot: Map<string, string>;
   aturanBerlaku: Awaited<ReturnType<typeof getAturanBerlakuRepository>>;
};

export class TugasAkhirSyncRun implements SyncRun {
   constructor(
      private readonly prisma: PrismaClient,
      private readonly logger: FastifyBaseLogger,
      private readonly signal: AbortSignal,
      readonly job: SyncJob,
      private readonly donePages: Set<number>,
      private readonly jeda: { jedaRequestMs?: number; jedaGagalMs?: number } = {},
   ) {}

   persist = async () => {
      try {
         await tugasAkhirState.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, `sinkron ${LABEL}: gagal menyimpan status ke Redis`);
      }
   };

   private catatDilewati = (jumlah: number, alasan: string) => {
      const catatan = `${jumlah} ${alasan}`;
      if (jumlah === 0 || this.job.tidak_dikenal.includes(catatan)) return;

      this.job.tidak_dikenal.push(catatan);
      this.logger.warn({ jumlah }, `sinkron ${LABEL}: ${alasan}`);
   };

   private unduh = async (ambil: PengambilSevima, id_periode: number) => {
      const { signal } = this;
      const tugasAkhir: SevimaTugasAkhir[] = [];
      const ujian: SevimaUjianTugasAkhir[] = [];
      const adaTa = await unduhPeriode<SevimaTugasAkhir>(
         ambil,
         signal,
         "tugas-akhir",
         id_periode,
         (data) => {
            tugasAkhir.push(...data);
         },
         "f-id_periode_mulai",
      );
      if (!adaTa) return null;
      if (tugasAkhir.length === 0) return { tugasAkhir, ujian };

      const adaUjian = await unduhPeriode<SevimaUjianTugasAkhir>(
         ambil,
         signal,
         "ujian-tugas-akhir",
         id_periode,
         (data) => {
            ujian.push(...data);
         },
         "f-id_periode_mulai_tugas_akhir",
      );
      return adaUjian ? { tugasAkhir, ujian } : null;
   };

   /** Mahasiswa yang sudah punya TA di SIAKAD tidak ikut, sehingga datanya tidak tertimpa. */
   private pasangkan = async (tugasAkhir: TugasAkhir[], id_periode: number) => {
      const baris: BarisTugasAkhir[] = [];
      let tidakAda = 0;
      for (let awal = 0; awal < tugasAkhir.length; awal += TA_PER_SIMPAN) {
         const potongan = tugasAkhir.slice(awal, awal + TA_PER_SIMPAN);
         const mahasiswa = await getMahasiswaTaRepository(
            this.prisma,
            potongan.map(({ nim }) => nim),
         );
         const perNim = new Map(mahasiswa.map((item) => [item.nim, item]));
         for (const item of potongan) {
            const ini = perNim.get(item.nim);
            if (!ini) tidakAda++;
            else if (ini._count.tugas_akhir === 0) baris.push({ ...item, mahasiswa: ini });
         }
      }

      this.catatDilewati(tidakAda, `NIM periode ${id_periode} tidak ada di SIAKAD`);
      return baris;
   };

   /** TA aktif memakai aturan yang berlaku bila tahapnya ada di sana; selain itu aturan khusus data lama. */
   private pilihAturan = async (baris: BarisTugasAkhir[], { aturanBerlaku, periodeLama }: Bersama) => {
      const terpilih = new Map<BarisTugasAkhir, Aturan>();
      const lama = new Map<number, BarisTugasAkhir[]>();
      for (const item of baris) {
         const berlaku = item.aktif ? aturanBerlaku(item.id_jenis, item.mahasiswa) : null;
         if (berlaku?.tahap.has(kunciNama(item.tahap))) terpilih.set(item, berlaku);
         else lama.set(item.id_jenis, [...(lama.get(item.id_jenis) ?? []), item]);
      }

      for (const [id_jenis, daftar] of lama) {
         const tahap = [...new Set(daftar.map((item) => item.tahap))];
         const aturan = await siapkanAturanLamaRepository(this.prisma, periodeLama, id_jenis, tahap, this.job.started_by);
         daftar.forEach((item) => terpilih.set(item, aturan));
      }

      return (item: BarisTugasAkhir) => terpilih.get(item) as Aturan;
   };

   private kerjakan = async (id_periode: number, bersama: Bersama): Promise<HasilHalaman> => {
      const { prisma, job, signal } = this;
      const unduhan = await this.unduh(bersama.ambil, id_periode);
      // TA disimpan sekali beserta sidangnya, jadi unduhan yang tidak lengkap tidak dipakai.
      if (!unduhan) return { tersimpan: 0, selesai: false };

      const { tugasAkhir, tidakLengkap, ganda } = petakanTugasAkhir(unduhan.tugasAkhir, unduhan.ujian);
      this.catatDilewati(tidakLengkap, `TA periode ${id_periode} tanpa judul atau tanggal`);
      this.catatDilewati(ganda, `TA ganda periode ${id_periode}`);

      const baris = await this.pasangkan(tugasAkhir, id_periode);
      this.catatDilewati(
         baris.flatMap(({ ujian }) => ujian).filter(({ kode_ruang }) => !bersama.ruang.has(kode_ruang)).length,
         `sidang periode ${id_periode} dengan ruang yang belum ada di SIAKAD`,
      );
      const aturan = await this.pilihAturan(baris, bersama);

      for (let awal = 0; awal < baris.length && !signal.aborted; awal += TA_PER_SIMPAN) {
         job.saved_data += await simpanTugasAkhirRepository(
            prisma,
            baris.slice(awal, awal + TA_PER_SIMPAN),
            { id_periode, periodeDikenal: bersama.periodeDikenal, ruang: bersama.ruang, slot: bersama.slot, aturan },
            job.started_by,
         );
         await this.persist();
      }

      return { tersimpan: 0, selesai: !signal.aborted };
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist, jeda } = this;
      const periode = await getDaftarPeriodeRepository(prisma);
      if (periode.length === 0) throw new Error("Belum ada periode di SIAKAD");

      job.total_page = periode.length;
      const periodeLama = Math.min(...periode);
      const { ruang, slot } = await getReferensiJadwalRepository(prisma);
      const bersama: Bersama = {
         ambil: await buatPengambilSevima({ prisma, job, signal, logger, label: LABEL, persist, ...jeda }),
         periodeDikenal: new Set(periode),
         periodeLama,
         ruang,
         slot,
         aturanBerlaku: await getAturanBerlakuRepository(prisma, periodeLama),
      };
      await kerjakanHalaman(
         { state: tugasAkhirState, job, donePages, signal, persist },
         1,
         (id_periode) => this.kerjakan(id_periode, bersama),
         periode,
      );
   };
}

const MAKS_ALASAN_DITAMPILKAN = 5;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const hasil =
      saved_data > 0 ? `${formatAngka.format(saved_data)} tugas akhir dan jadwal sidang ditambahkan` : "Tidak ada tugas akhir baru";
   if (tidak_dikenal.length === 0) return hasil;

   return `${hasil}. Dilewati: ${tidak_dikenal.slice(0, MAKS_ALASAN_DITAMPILKAN).join(", ")}${tidak_dikenal.length > MAKS_ALASAN_DITAMPILKAN ? ", …" : ""}`;
};

export const startSinkronTugasAkhirWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: tugasAkhirState,
      label: LABEL,
      logger,
      createRun: ({ signal, job, donePages }) => new TugasAkhirSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/perkuliahan/*", "GET:/portal/*", "GET:/kemahasiswaan/*", "GET:/akademik/*", "GET:/beranda*"],
   });
