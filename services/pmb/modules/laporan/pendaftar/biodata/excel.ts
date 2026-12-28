import ExcelJS from "exceljs";
import type { BarisLaporan, Kolom } from "./kolom";

/** Laporan biodata pendaftar. Semua kolom teks agar NIK, NISN, dan nomor HP tidak kehilangan angka. */
export const eksporBiodata = async (kolom: Kolom[], baris: BarisLaporan[]): Promise<Buffer> => {
   const wb = new ExcelJS.Workbook();
   const ws = wb.addWorksheet("Biodata Pendaftar", { views: [{ state: "frozen", ySplit: 1 }] });
   ws.columns = [{ header: "No", width: 6 }, ...kolom.map((k) => ({ header: k.label, width: k.lebar, style: { numFmt: "@" } }))];
   ws.addRows(baris.map((b, i) => [i + 1, ...kolom.map((k) => k.nilai(b))]));
   ws.getRow(1).font = { bold: true };
   return Buffer.from(await wb.xlsx.writeBuffer());
};
