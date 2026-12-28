import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { gambarAtauKosong, kopPdf } from "../../lib/pdf";

dayjs.extend(utc);

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

/** Kolom `date` disimpan tengah malam UTC; bagian tanggalnya dibaca apa adanya. */
const satuTanggal = (nilai: Date | string) => {
   const d = dayjs.utc(nilai);
   return `${d.date()} ${BULAN[d.month()]} ${d.year()}`;
};

/** "20 Desember 2026", atau rentang bila tanggal selesai berbeda. */
export const tanggalPanjang = (mulai: Date | string, selesai?: Date | string | null) => {
   const awal = satuTanggal(mulai);
   const akhir = selesai ? satuTanggal(selesai) : awal;
   return akhir === awal ? awal : `${awal} – ${akhir}`;
};

/** Kolom `time` dibaca sebagai jam dinding (UTC tanpa geser zona): "08.00–10.00 WIB". */
export const jamRentang = (mulai: Date | string, selesai: Date | string) =>
   `${dayjs.utc(mulai).format("HH.mm")}–${dayjs.utc(selesai).format("HH.mm")} WIB`;

export type DataKartu = {
   periode: string;
   kode_pendaftar: string;
   nama: string;
   jenis_program: string;
   prodi: string[];
   foto: string | null;
   tahapan: { nama: string; tanggal: string; jam: string; ruang: string }[];
};

export const dokumenKartu = (d: DataKartu): TDocumentDefinitions => ({
   pageSize: "A5",
   pageMargins: [28, 28, 28, 28],
   content: [
      // A5 potret: 420 pt dikurangi margin 2 × 28.
      kopPdf("Kartu Peserta Seleksi PMB", [d.periode], 364),
      {
         columns: [
            { width: 100, stack: [gambarAtauKosong(d.foto, 80, 100)] },
            {
               width: "*",
               stack: [
                  { text: d.kode_pendaftar, bold: true, fontSize: 15, margin: [0, 0, 0, 5] },
                  { text: d.nama, bold: true, margin: [0, 0, 0, 3] },
                  { text: d.jenis_program },
                  { text: d.prodi.join(", "), margin: [0, 3, 0, 0] },
               ],
            },
         ],
         margin: [0, 8, 0, 8],
      },
      {
         table: {
            widths: ["*", 70, 60, 80],
            headerRows: 1,
            body: [
               ["Tahapan", "Tanggal", "Jam", "Ruang"],
               ...d.tahapan.map((item) => [item.nama, item.tanggal, item.jam, item.ruang]),
            ],
         },
         layout: "lightHorizontalLines",
      },
      { text: "Bawa kartu ini dan identitas asli saat seleksi.", italics: true, fontSize: 9, margin: [0, 10, 0, 0] },
   ],
});

export type DataDaftarHadir = {
   periode: string;
   jenis_program: string;
   tahapan: string;
   tanggal: string;
   jam: string;
   ruang: string;
   peserta: { kode_pendaftar: string; nama: string; foto: string | null }[];
};

export const dokumenDaftarHadir = (d: DataDaftarHadir): TDocumentDefinitions => ({
   pageSize: "A4",
   pageMargins: [40, 40, 40, 40],
   content: [
      kopPdf("Daftar Hadir Peserta Seleksi PMB", [d.periode, `${d.tahapan} — ${d.jenis_program}`]),
      { text: `Tanggal: ${d.tanggal}  |  Jam: ${d.jam}  |  Ruang: ${d.ruang}`, margin: [0, 8, 0, 8] },
      {
         table: {
            headerRows: 1,
            dontBreakRows: true,
            widths: [25, 55, 85, "*", 90],
            body: [
               ["No", "Foto", "No. Ujian", "Nama", "Tanda Tangan"],
               ...d.peserta.map((p, index) => [
                  index + 1,
                  gambarAtauKosong(p.foto, 38, 48),
                  p.kode_pendaftar,
                  p.nama,
                  "",
               ]),
            ],
         },
      },
   ],
});
