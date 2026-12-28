import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { kopPdf } from "../../lib/pdf";
import { tanggalPanjang } from "../kartu-peserta/dokumen";

export type DataBuktiDaftarUlang = {
   nama: string;
   kode: string;
   nim: string;
   prodi: string;
   jenis_program: string;
   periode: string;
   /** `YYYY-MM-DD` (tanggal Jakarta). */
   tanggal_lunas: string;
   tanggal_cetak: string;
};

/** Bukti daftar ulang A4; tersedia setelah pembayaran lunas dan NIM terbit. */
export const dokumenBuktiDaftarUlang = (d: DataBuktiDaftarUlang): TDocumentDefinitions => ({
   pageSize: "A4",
   pageMargins: [56, 48, 56, 48],
   content: [
      kopPdf("Bukti Daftar Ulang", [d.periode], 483),
      { text: "Yang tercantum di bawah ini telah menyelesaikan daftar ulang sebagai mahasiswa baru:", margin: [0, 16, 0, 10] },
      {
         table: {
            widths: [140, "*"],
            body: [
               ["Nama", { text: d.nama, bold: true }],
               ["Nomor pendaftaran", d.kode],
               ["NIM", { text: d.nim, bold: true }],
               ["Program studi", { text: d.prodi, bold: true }],
               ["Jenis program", d.jenis_program],
               ["Tanggal lunas", tanggalPanjang(d.tanggal_lunas)],
            ],
         },
         layout: "noBorders",
      },
      { text: `Dicetak ${tanggalPanjang(d.tanggal_cetak)}`, italics: true, fontSize: 9, margin: [0, 24, 0, 0] },
   ],
});
