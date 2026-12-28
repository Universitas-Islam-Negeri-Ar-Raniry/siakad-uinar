import { expect, test } from "bun:test";
import { buatPdf } from "../../lib/pdf";
import { dokumenBuktiDiterima } from "./dokumen";

const data = {
   nama: "Ani Rahmah",
   kode: "2027100001",
   prodi: "Pendidikan Agama Islam",
   jenis_program: "Reguler",
   periode: "SPMB Mandiri — 2027/2028 Ganjil",
   daftar_ulang: { mulai: "2027-07-01", selesai: "2027-07-10" },
   dicetak: new Date("2027-06-20T03:00:00Z"),
};

test("dokumenBuktiDiterima memuat isi wajib", () => {
   const teks = JSON.stringify(dokumenBuktiDiterima(data).content);
   for (const isi of ["Bukti Diterima", "Ani Rahmah", "2027100001", "Pendidikan Agama Islam", "Reguler", "1 Juli 2027 – 10 Juli 2027", "20 Juni 2027"]) {
      expect(teks).toContain(isi);
   }
   expect(dokumenBuktiDiterima(data).pageSize).toBe("A4");
});

test("bukti diterima jadi PDF", async () => {
   const buf = await buatPdf(dokumenBuktiDiterima(data));
   expect(buf.subarray(0, 4).toString()).toBe("%PDF");
});
