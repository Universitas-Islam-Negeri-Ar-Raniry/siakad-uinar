import type { Prisma, PrismaClient } from "../../../../generated/prisma/client";

export type NotifikasiPendaftar =
   | { jenis: "pembayaran_formulir_dikonfirmasi"; id_pendaftar: string; event_key: string }
   | { jenis: "berkas_perlu_perbaikan"; id_pendaftar: string; id_syarat_pendaftaran: string; catatan: string; event_key: string }
   | {
        jenis: "jadwal_seleksi_diperbarui";
        id_pendaftar: string;
        nama_tahap: string;
        tanggal_mulai: string;
        tanggal_selesai: string;
        jam_mulai: string;
        jam_selesai: string;
        ruang?: string;
        event_key: string;
     }
   | { jenis: "hasil_seleksi_diumumkan"; id_pendaftar: string; id_jenis_program_periode_pendaftaran: string; event_key: string }
   | { jenis: "daftar_ulang_dibuka"; id_pendaftar: string; id_jenis_program_periode_pendaftaran: string; event_key: string };

type Db = PrismaClient | Prisma.TransactionClient;

export const antrekanEmail = async (db: Db, events: NotifikasiPendaftar[], availableAt?: Date) => {
   if (events.length === 0) return;

   await db.pmb_email_outbox.createMany({
      data: events.map(({ event_key, jenis, ...payload }) => ({
         event_key,
         event_type: jenis,
         payload: payload satisfies Prisma.InputJsonValue,
         ...(availableAt ? { available_at: availableAt } : {}),
      })),
      skipDuplicates: true,
   });
};
