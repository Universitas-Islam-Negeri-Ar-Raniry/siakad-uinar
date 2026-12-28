import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { DateHelper } from "../../helpers/date";
import { kopPdf } from "../../lib/pdf";
import { tanggalPanjang } from "../kartu-peserta/dokumen";

export type DataBuktiDiterima = {
   nama: string;
   kode: string;
   prodi: string;
   jenis_program: string;
   periode: string;
   daftar_ulang: { mulai: Date | string; selesai: Date | string };
   dicetak: Date;
};

/** Bukti diterima A4 tanpa nomor surat dan tanda tangan (keputusan pengguna). */
export const dokumenBuktiDiterima = (d: DataBuktiDiterima): TDocumentDefinitions => ({
   pageSize: "A4",
   pageMargins: [56, 48, 56, 48],
   content: [
      kopPdf("Bukti Diterima", [d.periode], 483),
      { text: "Yang tercantum di bawah ini dinyatakan DITERIMA sebagai calon mahasiswa baru:", margin: [0, 16, 0, 10] },
      {
         table: {
            widths: [140, "*"],
            body: [
               ["Nama", { text: d.nama, bold: true }],
               ["Nomor ujian", d.kode],
               ["Program studi", { text: d.prodi, bold: true }],
               ["Jenis program", d.jenis_program],
               ["Daftar ulang", tanggalPanjang(d.daftar_ulang.mulai, d.daftar_ulang.selesai)],
            ],
         },
         layout: "noBorders",
      },
      {
         text: "Lakukan daftar ulang pada tanggal tersebut.",
         margin: [0, 16, 0, 0],
      },
      { text: `Dicetak ${tanggalPanjang(DateHelper.toISODate(d.dicetak) ?? d.dicetak)}`, italics: true, fontSize: 9, margin: [0, 24, 0, 0] },
   ],
});
