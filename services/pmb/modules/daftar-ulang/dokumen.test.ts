import { expect, test } from "bun:test";
import { buatPdf } from "../../lib/pdf";
import { dokumenBuktiDaftarUlang } from "./dokumen";

const data = {
   nama: "Ani Rahmah",
   kode: "2027100001",
   nim: "261008001",
   prodi: "Pendidikan Agama Islam",
   jenis_program: "Reguler",
   periode: "SPMB Mandiri — 2027/2028 Ganjil",
   tanggal_lunas: "2027-07-02",
   tanggal_cetak: "2027-07-03",
};

test("dokumenBuktiDaftarUlang memuat isi wajib", () => {
   const doc = dokumenBuktiDaftarUlang(data);
   const teks = JSON.stringify(doc.content);
   for (const isi of ["Bukti Daftar Ulang", "Ani Rahmah", "2027100001", "261008001", "Pendidikan Agama Islam", "Reguler", "2 Juli 2027", "3 Juli 2027"]) {
      expect(teks).toContain(isi);
   }
   expect(doc.pageSize).toBe("A4");
});

test("bukti daftar ulang jadi PDF", async () => {
   const buf = await buatPdf(dokumenBuktiDaftarUlang(data));
   expect(buf.subarray(0, 5).toString()).toBe("%PDF-");
});
