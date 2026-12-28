import { expect, test } from "bun:test";
import ExcelJS from "exceljs";
import { eksporBiodata } from "./excel";
import { GRUP_KOLOM, KOLOM_BAWAAN, pilihKolom, selectUntuk, type BarisLaporan } from "./kolom";

test("kunci kolom unik dan kolom bawaan dikenal, sesuai urutan katalog", () => {
   const kunci = GRUP_KOLOM.flatMap((g) => g.kolom.map((k) => k.kunci));
   expect(new Set(kunci).size).toBe(kunci.length);
   expect(pilihKolom([])?.map((k) => k.kunci)).toEqual([...KOLOM_BAWAAN]);
});

test("pilihKolom mengikuti urutan katalog dan menolak kunci tak dikenal", () => {
   expect(pilihKolom(["nik", "nama", "nik"])?.map((k) => k.kunci)).toEqual(["nama", "nik"]);
   expect(pilihKolom(["nama", "foto"])).toBeNull();
});

test("selectUntuk hanya mengambil relasi yang dibutuhkan", () => {
   expect(Object.keys(selectUntuk(pilihKolom(["nama", "ayah_nama", "ayah_nik"])!)).sort()).toEqual(["ayah_pendaftar", "nama_mahasiswa"]);
   // Data di luar relasi pendaftar tidak boleh masuk ke select Prisma.
   expect(selectUntuk(pilihKolom(["wali_nama", "status_berkas"])!)).toEqual({});
});

test("ekspor hanya menulis kolom terpilih dan menjaga nol di depan", async () => {
   const kolom = pilihKolom(["kode_pendaftar", "pilihan_prodi", "prodi_lulus", "tanggal_daftar_ulang", "wali_nama"])!;
   const prodi = (nama: string) => ({ nama, tingkat_pend: { jenjang: "S1" } });
   const baris = {
      kode_pendaftar: "0012",
      pilihan_prodi_pendaftar: [
         { pilihan_ke: 1, status_lulus: "DITOLAK", program_studi: prodi("A") },
         { pilihan_ke: 2, status_lulus: "DITERIMA", program_studi: prodi("B") },
      ],
      // 23.30 UTC sudah berganti hari di WIB.
      daftar_ulang_pendaftar: { lunas_pada: "2026-12-14T23:30:00.000Z" },
      wali: null,
   } as unknown as BarisLaporan;
   const wb = new ExcelJS.Workbook();
   await wb.xlsx.load((await eksporBiodata(kolom, [baris])) as unknown as ArrayBuffer);
   const ws = wb.worksheets[0]!;
   const teks = (nomor: number) => Array.from({ length: ws.columnCount }, (_, i) => ws.getRow(nomor).getCell(i + 1).text);
   expect(teks(1)).toEqual(["No", "Kode Pendaftar", "Pilihan Program Studi", "Program Studi Lulus", "Tanggal Daftar Ulang", "Nama Wali"]);
   expect(teks(2)).toEqual(["1", "0012", "1. S1 - A; 2. S1 - B", "S1 - B", "15-12-2026", ""]);
});
