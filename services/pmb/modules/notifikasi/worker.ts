import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../../generated/prisma/client";
import { kirimEmail } from "../../lib/mailer";
import { buatSuratNotifikasi } from "./email";
import type { NotifikasiPendaftar } from "./outbox";

type Job = { id: string; event_type: NotifikasiPendaftar["jenis"]; payload: unknown; attempts: number };

const JENIS_NOTIFIKASI: readonly NotifikasiPendaftar["jenis"][] = [
   "pembayaran_formulir_dikonfirmasi",
   "berkas_perlu_perbaikan",
   "jadwal_seleksi_diperbarui",
   "hasil_seleksi_diumumkan",
   "daftar_ulang_dibuka",
];
const BATAS_PERCOBAAN = 8;
const JEDA_PERCOBAAN_DETIK = [30, 120, 600, 1800, 3600] as const;
const BATCH_SIZE = 25;

/** Raw SQL: Prisma tidak punya FOR UPDATE SKIP LOCKED, yang mencegah dua worker mengambil email yang sama tanpa saling menunggu. */
const klaimBatch = (prisma: PrismaClient) =>
   prisma.$transaction(async (tx) =>
      await tx.$queryRaw<Job[]>`
         WITH antre AS (
            SELECT id
              FROM pmb_email_outbox
             WHERE sent_at IS NULL
               AND failed_at IS NULL
               AND available_at <= now()
               AND (locked_until IS NULL OR locked_until < now())
             ORDER BY available_at, created_at
             FOR UPDATE SKIP LOCKED
             LIMIT ${BATCH_SIZE}
         )
         UPDATE pmb_email_outbox AS outbox
            SET locked_until = now() + interval '2 minutes',
                attempts = outbox.attempts + 1
           FROM antre
          WHERE outbox.id = antre.id
         RETURNING outbox.id, outbox.event_type, outbox.payload, outbox.attempts
      `,
   );

const kirimSatu = async (prisma: PrismaClient, logger: FastifyBaseLogger, job: Job) => {
   if (!JENIS_NOTIFIKASI.includes(job.event_type)) throw new Error(`Jenis notifikasi tidak dikenal: ${job.event_type}`);
   const message = await buatSuratNotifikasi(prisma, job);
   if (!message) {
      await prisma.pmb_email_outbox.update({ where: { id: job.id }, data: { sent_at: new Date(), locked_until: null } });
      logger.warn({ id: job.id, jenis: job.event_type }, "Email PMB dilewati: akun pendaftar tidak ditemukan atau belum terverifikasi.");
      return;
   }

   await kirimEmail(message);
   await prisma.pmb_email_outbox.update({
      where: { id: job.id },
      data: { sent_at: new Date(), locked_until: null, last_error: null },
   });
   logger.info({ id: job.id, jenis: job.event_type }, "Email notifikasi PMB terkirim.");
};

const catatGagal = async (prisma: PrismaClient, logger: FastifyBaseLogger, job: Job, error: unknown) => {
   const message = error instanceof Error ? error.message : String(error);
   const habis = job.attempts >= BATAS_PERCOBAAN;
   const jeda = JEDA_PERCOBAAN_DETIK[Math.min(job.attempts - 1, JEDA_PERCOBAAN_DETIK.length - 1)]!;

   try {
      await prisma.pmb_email_outbox.update({
         where: { id: job.id },
         data: {
            locked_until: null,
            last_error: message.slice(0, 2000),
            ...(habis
               ? { failed_at: new Date() }
               : { available_at: new Date(Date.now() + jeda * 1000) }),
         },
      });
   } catch (recordError) {
      logger.error(
         { id: job.id, error: recordError instanceof Error ? recordError.message : String(recordError) },
         "Gagal mencatat status retry email PMB.",
      );
   }

   logger.error(
      { id: job.id, jenis: job.event_type, percobaan: job.attempts, error: message, gagal_permanen: habis },
      "Pengiriman email notifikasi PMB gagal.",
   );
};

export async function prosesAntreanEmail(prisma: PrismaClient, logger: FastifyBaseLogger): Promise<number> {
   const jobs = await klaimBatch(prisma);

   for (const job of jobs) {
      try {
         await kirimSatu(prisma, logger, job);
      } catch (error) {
         await catatGagal(prisma, logger, job, error);
      }
   }

   return jobs.length;
}

export function mulaiWorkerEmail(prisma: PrismaClient, logger: FastifyBaseLogger) {
   let berjalan = false;
   const jalankan = async () => {
      if (berjalan) return;
      berjalan = true;
      try {
         await prosesAntreanEmail(prisma, logger);
      } catch (error) {
         logger.error({ error: error instanceof Error ? error.message : String(error) }, "Worker email PMB gagal memproses antrean.");
      } finally {
         berjalan = false;
      }
   };

   const timer = setInterval(() => void jalankan(), 5000);
   timer.unref();
   void jalankan();
   return () => clearInterval(timer);
}
