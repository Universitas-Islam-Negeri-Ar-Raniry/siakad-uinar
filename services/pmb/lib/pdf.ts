import sharp from "sharp";
import PdfPrinter from "pdfmake";
import vfs from "pdfmake/build/vfs_fonts";
import type { Content, TDocumentDefinitions } from "pdfmake/interfaces";

export const KOP_INSTITUSI = ["UNIVERSITAS ISLAM NEGERI AR-RANIRY BANDA ACEH", "PANITIA PENERIMAAN MAHASISWA BARU"] as const;

const font = (nama: string) => Buffer.from(vfs[nama] ?? "", "base64");

// Font Roboto dikemas bersama pdfmake; tidak ada unduhan saat runtime.
const printer = new PdfPrinter({
   Roboto: {
      normal: font("Roboto-Regular.ttf"),
      bold: font("Roboto-Medium.ttf"),
      italics: font("Roboto-Italic.ttf"),
      bolditalics: font("Roboto-MediumItalic.ttf"),
   },
});

export const buatPdf = (doc: TDocumentDefinitions): Promise<Buffer> =>
   new Promise((resolve, reject) => {
      const pdf = printer.createPdfKitDocument({ defaultStyle: { font: "Roboto", fontSize: 10 }, ...doc });
      const chunks: Buffer[] = [];
      pdf.on("data", (chunk: Buffer) => chunks.push(chunk));
      pdf.on("end", () => resolve(Buffer.concat(chunks)));
      pdf.on("error", reject);
      pdf.end();
   });

/** Kop teks institusi; `lebar` = lebar area isi halaman (A4 potret bermargin 40 = 515). */
export const kopPdf = (judul: string, subjudul: string[], lebar = 515): Content => [
   { text: KOP_INSTITUSI[0], bold: true, fontSize: 12, alignment: "center" },
   { text: KOP_INSTITUSI[1], bold: true, fontSize: 11, alignment: "center" },
   { canvas: [{ type: "line", x1: 0, y1: 4, x2: lebar, y2: 4, lineWidth: 1 }], margin: [0, 0, 0, 8] },
   { text: judul, bold: true, fontSize: 12, alignment: "center" },
   ...subjudul.map((teks): Content => ({ text: teks, alignment: "center" })),
   { text: "", margin: [0, 0, 0, 8] },
];

/**
 * Perkecil pas foto untuk PDF: putar sesuai EXIF, muat dalam 300x400 px, JPEG kualitas 80.
 * `null` bila bytes bukan gambar yang bisa dibaca, supaya PDF tetap terbit dengan kotak "Foto tidak tersedia".
 */
export const perkecilFoto = async (buffer: Buffer): Promise<Buffer | null> => {
   try {
      return await sharp(buffer).rotate().resize(300, 400, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 80 }).toBuffer();
   } catch {
      return null;
   }
};

/** Gambar dari data URL; tanpa foto → kotak bertulisan "Foto tidak tersedia". */
export const gambarAtauKosong = (dataUrl: string | null, width: number, height: number): Content =>
   dataUrl
      ? { image: dataUrl, fit: [width, height], alignment: "center" }
      : {
           table: {
              widths: [width],
              heights: [height],
              body: [[{ text: "Foto tidak tersedia", alignment: "center", fontSize: 7, color: "#666666", margin: [0, height / 2 - 6, 0, 0] }]],
           },
        };
