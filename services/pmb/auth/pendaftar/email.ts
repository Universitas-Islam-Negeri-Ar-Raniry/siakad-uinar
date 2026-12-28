import { encode as escape } from "html-entities";
import { kirimEmail } from "../../lib/mailer";

const tombol = (url: string, label: string) =>
   `<p><a href="${escape(url)}" style="display:inline-block;padding:10px 18px;background:#0f766e;color:#fff;border-radius:6px;text-decoration:none">${label}</a></p>
<p style="color:#555;font-size:13px">Jika tombol tidak berfungsi, salin tautan ini ke browser:<br>${escape(url)}</p>`;

export const kirimVerifikasiEmail = (to: string, nama: string, url: string) =>
   kirimEmail({
      to,
      subject: "Verifikasi email akun PMB UIN Ar-Raniry",
      text: `Halo ${nama},\n\nBuka tautan berikut untuk memverifikasi email akun pendaftaran Anda:\n${url}\n\nAbaikan email ini jika Anda tidak membuat akun.`,
      html: `<p>Halo ${escape(nama)},</p><p>Klik tombol berikut untuk memverifikasi email akun pendaftaran Anda.</p>${tombol(url, "Verifikasi email")}<p>Abaikan email ini jika Anda tidak membuat akun.</p>`,
   });

export const kirimResetPassword = (to: string, nama: string, url: string) =>
   kirimEmail({
      to,
      subject: "Atur ulang kata sandi akun PMB UIN Ar-Raniry",
      text: `Halo ${nama},\n\nBuka tautan berikut untuk mengatur ulang kata sandi:\n${url}\n\nTautan berlaku 1 jam. Abaikan email ini jika Anda tidak memintanya.`,
      html: `<p>Halo ${escape(nama)},</p><p>Klik tombol berikut untuk mengatur ulang kata sandi. Tautan berlaku 1 jam.</p>${tombol(url, "Atur ulang kata sandi")}<p>Abaikan email ini jika Anda tidak memintanya.</p>`,
   });
