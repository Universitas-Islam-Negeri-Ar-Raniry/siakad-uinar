import { encode as escape } from "html-entities";
import type { PrismaClient } from "../../../../generated/prisma/client";
import { DateHelper } from "../../helpers/date";
import type { NotifikasiPendaftar } from "./outbox";

export type SuratNotifikasi = { to: string; subject: string; text: string; html: string };

type EventJenis = NotifikasiPendaftar["jenis"];
type Job = { event_type: EventJenis; payload: unknown };
type Payload = Record<string, unknown>;

type KonteksEmail = {
   id_pendaftar: string;
   nama: string;
   kode: string;
   email: string;
   nama_berkas?: string;
   catatan?: string;
   nama_tahap?: string;
   tanggal_mulai?: string;
   tanggal_selesai?: string;
   jam_mulai?: string;
   jam_selesai?: string;
   ruang?: string;
   diterima?: boolean;
   nama_prodi?: string;
   tanggal_awal_daftar_ulang?: string;
   tanggal_akhir_daftar_ulang?: string;
};

const isRecord = (value: unknown): value is Payload => typeof value === "object" && value !== null && !Array.isArray(value);
const teks = (value: unknown): string | null => (typeof value === "string" ? value : null);

const portalUrl = (id: string) => {
   const origin = process.env.PMB_PORTAL_URL?.split(",")[0]?.trim() || "http://localhost:5173";
   return new URL(`/daftar/${encodeURIComponent(id)}`, origin).toString();
};

const htmlEmail = (nama: string, isi: string[], url: string) =>
   `<p>Halo ${escape(nama)},</p>${isi.map((baris) => `<p>${escape(baris)}</p>`).join("")}<p><a href="${escape(url)}">Buka portal PMB</a></p>`;

const surat = (konteks: KonteksEmail, subject: string, isi: string[]): SuratNotifikasi => {
   const url = portalUrl(konteks.id_pendaftar);
   return {
      to: konteks.email,
      subject,
      text: `Halo ${konteks.nama},\n\n${isi.join("\n\n")}\n\nBuka portal PMB: ${url}`,
      html: htmlEmail(konteks.nama, isi, url),
   };
};

export function renderEmailNotifikasi(jenis: EventJenis, konteks: KonteksEmail): SuratNotifikasi {
   const pengenal = `Kode pendaftar: ${konteks.kode}.`;
   switch (jenis) {
      case "pembayaran_formulir_dikonfirmasi":
         return surat(konteks, "Pembayaran formulir PMB telah dikonfirmasi", [
            "Pembayaran formulir Anda telah dikonfirmasi oleh panitia. Silakan lanjutkan melengkapi berkas pendaftaran.",
            pengenal,
         ]);

      case "berkas_perlu_perbaikan":
         if (!konteks.nama_berkas || !konteks.catatan) throw new Error("Informasi perbaikan berkas notifikasi tidak lengkap.");
         return surat(konteks, "Berkas pendaftaran perlu diperbaiki", [
            `Berkas ${konteks.nama_berkas} perlu diperbaiki.`,
            `Catatan panitia: ${konteks.catatan}`,
            pengenal,
         ]);

      case "jadwal_seleksi_diperbarui":
         if (!konteks.nama_tahap || !konteks.tanggal_mulai || !konteks.tanggal_selesai || !konteks.jam_mulai || !konteks.jam_selesai) {
            throw new Error("Informasi jadwal seleksi notifikasi tidak lengkap.");
         }
         return surat(konteks, "Jadwal seleksi PMB diperbarui", [
            `Jadwal ${konteks.nama_tahap} Anda diperbarui: ${konteks.tanggal_mulai}–${konteks.tanggal_selesai}, pukul ${konteks.jam_mulai}–${konteks.jam_selesai}.`,
            ...(konteks.ruang ? [`Ruang: ${konteks.ruang}.`] : []),
            pengenal,
         ]);

      case "hasil_seleksi_diumumkan":
         return surat(konteks, "Hasil seleksi PMB telah diumumkan", [
            konteks.diterima && konteks.nama_prodi
               ? `Selamat, Anda diterima pada program studi ${konteks.nama_prodi}.`
               : "Hasil seleksi Anda telah diumumkan. Silakan buka portal untuk melihat keputusan.",
            pengenal,
         ]);

      case "daftar_ulang_dibuka":
         if (!konteks.tanggal_awal_daftar_ulang || !konteks.tanggal_akhir_daftar_ulang) {
            throw new Error("Informasi masa daftar ulang notifikasi tidak lengkap.");
         }
         return surat(konteks, "Daftar ulang PMB telah dibuka", [
            `Masa daftar ulang berlangsung ${konteks.tanggal_awal_daftar_ulang} sampai ${konteks.tanggal_akhir_daftar_ulang}. Buka portal untuk memeriksa persyaratan dan menyelesaikan proses daftar ulang.`,
            pengenal,
         ]);
   }
}

export async function buatSuratNotifikasi(prisma: PrismaClient, job: Job): Promise<SuratNotifikasi | null> {
   if (!isRecord(job.payload)) throw new Error("Payload notifikasi PMB tidak valid.");
   const idPendaftar = teks(job.payload.id_pendaftar);
   if (!idPendaftar) throw new Error("Payload notifikasi PMB tidak memiliki id_pendaftar.");

   const pendaftar = await prisma.pendaftar.findUnique({
      where: { id: idPendaftar },
      select: {
         id: true,
         nama_mahasiswa: true,
         kode_pendaftar: true,
         auth_user: { select: { email: true, email_verified: true } },
      },
   });
   if (!pendaftar?.auth_user?.email_verified) return null;

   const konteks: KonteksEmail = {
      id_pendaftar: pendaftar.id,
      nama: pendaftar.nama_mahasiswa,
      kode: pendaftar.kode_pendaftar,
      email: pendaftar.auth_user.email,
   };

   switch (job.event_type) {
      case "pembayaran_formulir_dikonfirmasi":
         return renderEmailNotifikasi(job.event_type, konteks);

      case "berkas_perlu_perbaikan": {
         const idSyarat = teks(job.payload.id_syarat_pendaftaran);
         const catatan = teks(job.payload.catatan);
         if (!idSyarat || !catatan) throw new Error("Payload notifikasi perbaikan berkas tidak valid.");
         const syarat = await prisma.syarat_pendaftaran.findUnique({
            where: { id: idSyarat },
            select: { syarat_seleksi: { select: { nama: true } } },
         });
         return renderEmailNotifikasi(job.event_type, {
            ...konteks,
            nama_berkas: syarat?.syarat_seleksi.nama ?? "pendaftaran",
            catatan,
         });
      }

      case "jadwal_seleksi_diperbarui": {
         const namaTahap = teks(job.payload.nama_tahap);
         const tanggalMulai = teks(job.payload.tanggal_mulai);
         const tanggalSelesai = teks(job.payload.tanggal_selesai);
         const jamMulai = teks(job.payload.jam_mulai);
         const jamSelesai = teks(job.payload.jam_selesai);
         if (!namaTahap || !tanggalMulai || !tanggalSelesai || !jamMulai || !jamSelesai) {
            throw new Error("Payload notifikasi jadwal seleksi tidak valid.");
         }
         return renderEmailNotifikasi(job.event_type, {
            ...konteks,
            nama_tahap: namaTahap,
            tanggal_mulai: tanggalMulai,
            tanggal_selesai: tanggalSelesai,
            jam_mulai: jamMulai,
            jam_selesai: jamSelesai,
            ruang: teks(job.payload.ruang) ?? undefined,
         });
      }

      case "hasil_seleksi_diumumkan": {
         const idJenisProgram = teks(job.payload.id_jenis_program_periode_pendaftaran);
         if (!idJenisProgram) throw new Error("Payload notifikasi hasil seleksi tidak valid.");
         const pilihan = await prisma.pilihan_prodi_pendaftar.findMany({
            where: { id_pendaftar: pendaftar.id, id_jenis_program_periode_pendaftaran: idJenisProgram },
            orderBy: { pilihan_ke: "asc" },
            select: { status_lulus: true, program_studi: { select: { nama: true } } },
         });
         const diterima = pilihan.find((item) => item.status_lulus === "DITERIMA");
         return renderEmailNotifikasi(job.event_type, { ...konteks, diterima: Boolean(diterima), nama_prodi: diterima?.program_studi.nama });
      }

      case "daftar_ulang_dibuka": {
         const idJenisProgram = teks(job.payload.id_jenis_program_periode_pendaftaran);
         if (!idJenisProgram) throw new Error("Payload notifikasi daftar ulang tidak valid.");
         const program = await prisma.jenis_program_periode_pendaftaran.findUnique({
            where: { id: idJenisProgram },
            select: {
               periode_pendaftaran: { select: { tanggal_awal_daftar_ulang: true, tanggal_akhir_daftar_ulang: true } },
            },
         });
         if (!program) throw new Error("Periode daftar ulang notifikasi tidak ditemukan.");
         const diterima = await prisma.pilihan_prodi_pendaftar.findFirst({
            where: { id_pendaftar: pendaftar.id, id_jenis_program_periode_pendaftaran: idJenisProgram, status_lulus: "DITERIMA" },
            select: { id: true },
         });
         if (!diterima) return null;
         return renderEmailNotifikasi(job.event_type, {
            ...konteks,
            tanggal_awal_daftar_ulang: DateHelper.toISODate(program.periode_pendaftaran.tanggal_awal_daftar_ulang) ?? undefined,
            tanggal_akhir_daftar_ulang: DateHelper.toISODate(program.periode_pendaftaran.tanggal_akhir_daftar_ulang) ?? undefined,
         });
      }
   }
}
