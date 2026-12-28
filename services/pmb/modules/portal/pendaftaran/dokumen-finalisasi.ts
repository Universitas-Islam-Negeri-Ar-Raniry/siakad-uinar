import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { kopPdf } from "../../../lib/pdf";
import { tanggalPanjang } from "../../kartu-peserta/dokumen";

export type DataBuktiFinalisasi = {
   nama: string;
   kode: string;
   periode: string;
   jalur: string;
   jenis_program: string;
   prodi: string[];
   dicetak: Date;
};

export const dokumenBuktiFinalisasi = (d: DataBuktiFinalisasi): TDocumentDefinitions => ({
   pageSize: "A4",
   pageMargins: [56, 48, 56, 48],
   content: [
      kopPdf("Bukti Finalisasi Pendaftaran", [d.periode], 483),
      { text: "Pendaftaran berikut telah diselesaikan dan dikunci oleh sistem:", margin: [0, 16, 0, 10] },
      {
         table: {
            widths: [140, "*"],
            body: [
               ["Nama pendaftar", { text: d.nama, bold: true }],
               ["Kode pendaftar", d.kode],
               ["Jalur", d.jalur],
               ["Jenis program", d.jenis_program],
               ["Pilihan program studi", d.prodi.length > 0 ? d.prodi.join("\n") : "-"],
            ],
         },
         layout: "noBorders",
      },
      {
         text: "Bukti ini merupakan ringkasan finalisasi data pendaftaran. Perubahan data hanya dapat dilakukan melalui mekanisme perbaikan yang ditetapkan panitia.",
         margin: [0, 16, 0, 0],
      },
      { text: `Dicetak ${tanggalPanjang(d.dicetak)}`, italics: true, fontSize: 9, margin: [0, 24, 0, 0] },
   ],
});
