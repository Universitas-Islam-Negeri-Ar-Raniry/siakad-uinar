import { describe, expect, test } from "bun:test";
import ExcelJS from "exceljs";
import { bacaPesertaNasional, KOLOM_PESERTA_NASIONAL, templatPesertaNasional } from "./excel";

type Sel = ExcelJS.CellValue | { nilai: ExcelJS.CellValue; fmt: string };
const buatBuku = async (baris: Sel[][], header: string[] = [...KOLOM_PESERTA_NASIONAL]) => {
   const wb = new ExcelJS.Workbook();
   const ws = wb.addWorksheet("Peserta");
   ws.addRow(header);
   for (const b of baris) {
      const row = ws.addRow(b.map((s) => (s !== null && typeof s === "object" && "fmt" in s ? s.nilai : s)));
      b.forEach((s, i) => {
         if (s !== null && typeof s === "object" && "fmt" in s) row.getCell(i + 1).numFmt = s.fmt;
      });
   }
   return Buffer.from(await wb.xlsx.writeBuffer());
};
const ctx = (nomorAda: string[] = []) => ({ prodiPerKode: new Map([["TI", "00000000-0000-0000-0000-000000000007"]]), nomorAda: new Set(nomorAda) });

describe("bacaPesertaNasional", () => {
   test("nomor ujian angka berformat nol di depan tetap sama", async () => {
      const buf = await buatBuku([[{ nilai: 12345, fmt: "0000000" }, "Ani", "01/05/2007", "Siti  Aminah,", "TI", null]]);
      const r = await bacaPesertaNasional(buf, ctx());
      expect(r).toEqual({
         ok: true,
         data: [{ nomor_ujian: "0012345", nama: "Ani", tanggal_lahir: "2007-05-01", nama_ibu: "Siti  Aminah,", nama_ibu_normal: "SITI AMINAH", id_program_studi: "00000000-0000-0000-0000-000000000007", nisn: null }],
      });
   });
   test("nomor ujian teks nol di depan tetap", async () => {
      const r = await bacaPesertaNasional(await buatBuku([["0012345", "Ani", "2007-05-01", "Siti", "TI", "0012345678"]]), ctx());
      expect(r.ok && r.data[0]).toMatchObject({ nomor_ujian: "0012345", nisn: "0012345678", tanggal_lahir: "2007-05-01" });
   });
   test("tanggal sel Date sama dengan teks", async () => {
      const r = await bacaPesertaNasional(await buatBuku([["1", "Ani", new Date(Date.UTC(2007, 4, 1)), "Siti", "TI", null]]), ctx());
      expect(r.ok && r.data[0]?.tanggal_lahir).toBe("2007-05-01");
   });
   test("kode prodi tidak dikenal", async () => {
      const r = await bacaPesertaNasional(await buatBuku([["1", "Ani", "01/05/2007", "Siti", "XYZ", null]]), ctx());
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.galat[0]).toEqual({ baris: 2, pesan: "Kode prodi XYZ tidak terdaftar pada jenis program ini." });
   });
   test("nomor ujian ganda dalam file galat pada baris kedua", async () => {
      const r = await bacaPesertaNasional(
         await buatBuku([
            ["1", "Ani", "01/05/2007", "Siti", "TI", null],
            ["1", "Budi", "02/05/2007", "Siti", "TI", null],
         ]),
         ctx(),
      );
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.galat).toEqual([{ baris: 3, pesan: "Nomor ujian 1 muncul lebih dari sekali di berkas." }]);
   });
   test("nomor ujian sudah ada", async () => {
      const r = await bacaPesertaNasional(await buatBuku([["1", "Ani", "01/05/2007", "Siti", "TI", null]]), ctx(["1"]));
      expect(!r.ok && r.galat[0]?.pesan).toBe("Nomor ujian 1 sudah terdaftar pada periode ini.");
   });
   test("kolom wajib kosong, tanggal rusak, nama ibu hanya tanda baca", async () => {
      const r = await bacaPesertaNasional(
         await buatBuku([
            ["", "Ani", "01/05/2007", "Siti", "TI", null],
            ["2", "Ani", "31/02/2007", "Siti", "TI", null],
            ["3", "Ani", "01/05/2007", " ,. ", "TI", null],
         ]),
         ctx(),
      );
      expect(!r.ok && r.galat.map((g) => [g.baris, g.pesan])).toEqual([
         [2, "Nomor ujian wajib diisi."],
         [3, "Tanggal lahir tidak terbaca; gunakan DD/MM/YYYY atau YYYY-MM-DD."],
         [4, "Nama ibu kandung wajib diisi."],
      ]);
   });
   test("baris kosong dilewati; templat dapat dibaca ulang", async () => {
      const r = await bacaPesertaNasional(await templatPesertaNasional(), ctx());
      expect(r).toEqual({ ok: true, data: [] });
   });
   test("nama, nama ibu atau nama ibu ternormalisasi melebihi 100 karakter ditolak, tidak dipotong", async () => {
      const panjang = "A".repeat(101);
      const r = await bacaPesertaNasional(
         await buatBuku([
            ["1", panjang, "2007-05-01", "Siti", "TI", null],
            ["2", "Ani", "2007-05-01", panjang, "TI", null],
            ["3", "Ani", "2007-05-01", "B".repeat(100), "TI", null],
         ]),
         ctx(),
      );
      expect(!r.ok && r.galat.map((g) => [g.baris, g.pesan])).toEqual([
         [2, "Nama maksimal 100 karakter."],
         [3, "Nama ibu kandung maksimal 100 karakter."],
      ]);
   });
});
