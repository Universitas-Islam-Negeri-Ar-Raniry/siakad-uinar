import { describe, expect, test } from "bun:test";
import ExcelJS from "exceljs";
import { bacaBarisImpor, bacaImporNilai, eksporKelengkapanSyarat, eksporKelulusan, eksporNilaiSeleksi, eksporSyaratSeleksi, namaSheet, templatNilai } from "./excel";

const peserta = new Map([
   ["001", "id-1"],
   ["002", "id-2"],
]);
const baris = (b: number, kode: string, nilai: string, hadir = "") => ({ baris: b, kode, hadir, nilai });

test("templat lalu baca ulang", async () => {
   const buf = await templatNilai("Tes Tulis", [
      { kode_pendaftar: "001", nama: "Ani", ruang: "R101", hadir: true, nilai: 85.5 },
      { kode_pendaftar: "002", nama: "Budi", ruang: null, hadir: false, nilai: null },
   ]);
   const mentah = await bacaImporNilai(buf);
   expect(mentah.map((m) => [m.kode, m.hadir, m.nilai])).toEqual([
      ["001", "IYA", "85.5"],
      ["002", "TIDAK", ""],
   ]);
});

describe("bacaBarisImpor", () => {
   test("koma desimal", () => {
      expect(bacaBarisImpor([baris(2, "001", "85,5")], peserta)).toEqual({ ok: true, data: [{ id_pendaftar: "id-1", hadir: true, nilai: 85.5 }] });
   });
   test("kode asing", () => {
      expect(bacaBarisImpor([baris(2, "999", "80")], peserta)).toEqual({ ok: false, galat: [{ baris: 2, pesan: "Kode 999 bukan peserta jadwal ini." }] });
   });
   test("kode ganda", () => {
      const r = bacaBarisImpor([baris(2, "001", "80"), baris(3, "001", "70")], peserta);
      expect(r).toEqual({ ok: false, galat: [{ baris: 3, pesan: "Kode 001 muncul lebih dari sekali." }] });
   });
   test("nilai 101 galat", () => {
      const r = bacaBarisImpor([baris(2, "001", "101")], peserta);
      expect(r.ok).toBe(false);
   });
   test("hadir TIDAK → nilai null", () => {
      expect(bacaBarisImpor([baris(2, "001", "80", "tidak")], peserta)).toEqual({ ok: true, data: [{ id_pendaftar: "id-1", hadir: false, nilai: null }] });
   });
   test("hadir tidak dikenal galat", () => {
      expect(bacaBarisImpor([baris(2, "001", "80", "mungkin")], peserta).ok).toBe(false);
   });
   test("satu galat → ok false tanpa data", () => {
      const r = bacaBarisImpor([baris(2, "001", "80"), baris(3, "002", "abc")], peserta);
      expect(r).toEqual({ ok: false, galat: [{ baris: 3, pesan: expect.any(String) }] });
   });
   test("kode kosong tetapi berisi nilai galat (M4)", () => {
      expect(bacaBarisImpor([baris(2, "", "80"), baris(3, "", "", "TIDAK")], peserta)).toEqual({
         ok: false,
         galat: [
            { baris: 2, pesan: "Kode pendaftar kosong pada baris yang berisi nilai." },
            { baris: 3, pesan: "Kode pendaftar kosong pada baris yang berisi nilai." },
         ],
      });
   });
   test("baris kode kosong dilewati", () => {
      expect(bacaBarisImpor([baris(2, "", ""), baris(3, "002", "70")], peserta)).toEqual({ ok: true, data: [{ id_pendaftar: "id-2", hadir: true, nilai: 70 }] });
   });
   test("nilai kosong pada baris hadir dilewati agar nilai tersimpan tidak terhapus", () => {
      expect(bacaBarisImpor([baris(2, "001", ""), baris(3, "002", "70")], peserta)).toEqual({
         ok: true,
         data: [{ id_pendaftar: "id-2", hadir: true, nilai: 70 }],
      });
   });
});

test("eksporKelulusan menghasilkan xlsx yang bisa dibaca", async () => {
   const buf = await eksporKelulusan("Hasil", [
      { prodi: "PAI", peringkat: 1, kode: "001", nama: "Ani", nilai_akhir: 84.2, keputusan: "Diterima", cadangan: false },
   ]);
   const wb = new ExcelJS.Workbook();
   await wb.xlsx.load(buf);
   const ws = wb.worksheets[0];
   const header = (ws.getRow(1).values as unknown[]).slice(1);
   expect(header).toEqual(["Prodi", "Peringkat", "Kode Pendaftar", "Nama", "Nilai Akhir", "Keputusan", "Cadangan"]);
   expect(ws.getRow(2).getCell(3).text).toBe("001");
});

describe("namaSheet (DU M6)", () => {
   test("karakter terlarang dibuang dan dipotong 31", () => {
      expect(namaSheet("Kelulusan S1/S2 [Reguler]: A*B?\\C", "X")).toBe("Kelulusan S1S2 Reguler ABC");
      expect(namaSheet("a".repeat(40), "X")).toHaveLength(31);
   });
   test("kosong atau hanya karakter terlarang → cadangan", () => {
      expect(namaSheet("", "Nilai")).toBe("Nilai");
      expect(namaSheet("/[]", "Nilai")).toBe("Nilai");
   });
   test("eksporKelulusan dengan judul bergaris miring tidak galat", async () => {
      await expect(eksporKelulusan("Kelulusan S1/D3", [])).resolves.toBeInstanceOf(Buffer);
   });
});

test("eksporNilaiSeleksi: kolom tahapan dinamis", async () => {
   const buf = await eksporNilaiSeleksi("Nilai Seleksi", ["Tes Tulis", "Wawancara"], [
      {
         kode: "001",
         nama: "Ani",
         periode: "2026/2027 · Gelombang 1 · SNBP",
         jenis_program: "Reguler",
         pilihan: "1. S1 Informatika",
         nilai: { "Tes Tulis": 80, Wawancara: "Tidak hadir" },
         nilai_akhir: null,
         status: "Tidak hadir tahapan wajib",
         alasan: "Tidak hadir: Wawancara",
      },
   ]);
   const wb = new ExcelJS.Workbook();
   await wb.xlsx.load(buf);
   const ws = wb.worksheets[0]!;
   expect((ws.getRow(1).values as unknown[]).slice(1)).toEqual([
      "Kode Pendaftar",
      "Nama",
      "Periode",
      "Jenis Program",
      "Pilihan Prodi",
      "Tes Tulis",
      "Wawancara",
      "Nilai Akhir",
      "Status",
      "Keterangan",
   ]);
   expect(ws.getCell("F2").value).toBe(80);
   expect(ws.getCell("G2").value).toBe("Tidak hadir");
   expect(ws.getCell("H2").value ?? null).toBeNull();
});

test("eksporSyaratSeleksi menghasilkan xlsx yang bisa dibaca", async () => {
   const buf = await eksporSyaratSeleksi("Syarat Seleksi", [
      {
         kode: "2026010001",
         nama: "Ani",
         periode: "2026/2027 · Gelombang 1 · Mandiri",
         jenis_program: "Reguler",
         syarat: 4,
         wajib: 3,
         valid: 2,
         menunggu: 1,
         tidak_valid: 0,
         belum_diunggah: 1,
         foto: "Valid",
         status: "Perlu verifikasi",
      },
   ]);
   const wb = new ExcelJS.Workbook();
   await wb.xlsx.load(buf);
   const ws = wb.worksheets[0];
   expect((ws.getRow(1).values as unknown[]).slice(1)).toEqual([
      "Kode Pendaftar",
      "Nama",
      "Periode",
      "Jenis Program",
      "Jumlah Syarat",
      "Syarat Wajib",
      "Valid",
      "Menunggu Verifikasi",
      "Tidak Valid",
      "Wajib Belum Diunggah",
      "Pas Foto",
      "Status",
   ]);
   expect(ws.getRow(2).getCell(1).text).toBe("2026010001");
   expect(ws.getRow(2).getCell(1).numFmt).toBe("@");
});

test("eksporKelengkapanSyarat menulis header dan baris", async () => {
   const baris = {
      kode: "2026010001",
      nama: "Ani",
      periode: "2026/2027 · Gelombang 1 · Mandiri",
      jenis_program: "Reguler",
      handphone: "08123",
      email: "ani@contoh.id",
      bayar: "Lengkap",
      foto: "Belum",
      berkas: "2/3",
      ayah: "Lengkap",
      ibu: "Lengkap",
      pendidikan: "Belum",
      pilihan: "—",
      kurang: "Pas foto, Pendidikan terakhir",
      status: "Belum lengkap",
      dihubungi: "Belum",
   };
   const buf = await eksporKelengkapanSyarat("Kelengkapan", [baris]);
   const wb = new ExcelJS.Workbook();
   await wb.xlsx.load(buf);
   const ws = wb.worksheets[0];
   expect((ws.getRow(1).values as unknown[]).slice(1)).toEqual([
      "Kode Pendaftar",
      "Nama",
      "Periode",
      "Jenis Program",
      "Handphone",
      "Email",
      "Bayar Formulir",
      "Pas Foto",
      "Berkas Wajib",
      "Data Ayah",
      "Data Ibu",
      "Pendidikan",
      "Pilihan Prodi",
      "Item Kurang",
      "Status",
      "Sudah Dihubungi",
   ]);
   expect((ws.getRow(2).values as unknown[]).slice(1)).toEqual(Object.values(baris));
});
