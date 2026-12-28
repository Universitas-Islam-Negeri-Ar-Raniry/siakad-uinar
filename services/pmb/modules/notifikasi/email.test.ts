import { expect, test } from "bun:test";
import { renderEmailNotifikasi } from "./email";

const dasar = {
   id_pendaftar: "8bf2f46b-45d0-4b13-95f5-cc755d86cf8b",
   nama: "Alya",
   kode: "PMB001",
   email: "alya@example.test",
};

test("email pembayaran berisi kode pendaftar dan tautan portal", () => {
   const email = renderEmailNotifikasi("pembayaran_formulir_dikonfirmasi", dasar);

   expect(email.to).toBe(dasar.email);
   expect(email.subject).toContain("Pembayaran formulir");
   expect(email.text).toContain("PMB001");
   expect(email.text).toContain(`/daftar/${dasar.id_pendaftar}`);
});

test("email perbaikan berkas meng-escape isi dinamis pada HTML", () => {
   const email = renderEmailNotifikasi("berkas_perlu_perbaikan", {
      ...dasar,
      nama_berkas: "Ijazah <img src=x>",
      catatan: "<script>alert(1)</script>",
   });

   expect(email.text).toContain("<script>alert(1)</script>");
   expect(email.html).not.toContain("<script>");
   expect(email.html).toContain("&lt;script&gt;");
   expect(email.html).toContain("&lt;img");
});

test("email hasil seleksi membedakan diterima dan belum diterima", () => {
   const diterima = renderEmailNotifikasi("hasil_seleksi_diumumkan", {
      ...dasar,
      diterima: true,
      nama_prodi: "Teknik Informatika",
   });
   const belumDiterima = renderEmailNotifikasi("hasil_seleksi_diumumkan", { ...dasar, diterima: false });

   expect(diterima.text).toContain("Teknik Informatika");
   expect(belumDiterima.text).toContain("Hasil seleksi Anda telah diumumkan");
});
