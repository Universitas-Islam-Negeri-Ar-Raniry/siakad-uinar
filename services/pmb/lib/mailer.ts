import nodemailer from "nodemailer";

const isProduction = process.env.NODE_ENV === "production";

const transporter = process.env.SMTP_HOST
   ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
     })
   : null;

interface Surat {
   to: string;
   subject: string;
   text: string;
   html: string;
}

/**
 * Kirim email lewat SMTP. Tanpa SMTP_HOST di luar production, isi email dicetak ke log
 * agar tautan verifikasi/reset tetap bisa dipakai saat pengembangan.
 */
export async function kirimEmail(surat: Surat): Promise<void> {
   if (!transporter) {
      if (isProduction) throw new Error("SMTP_HOST belum diatur; email tidak dapat dikirim.");
      console.info(`[mailer:dev] Kepada: ${surat.to}\nSubjek: ${surat.subject}\n${surat.text}`);
      return;
   }

   await transporter.sendMail({ from: process.env.SMTP_FROM ?? process.env.SMTP_USER, ...surat });
}
