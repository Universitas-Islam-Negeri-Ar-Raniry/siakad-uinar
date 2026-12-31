import PdfPrinter from "pdfmake";
import vfs from "pdfmake/build/vfs_fonts";
import type { TDocumentDefinitions } from "pdfmake/interfaces";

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
