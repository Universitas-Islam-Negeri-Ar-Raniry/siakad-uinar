import { expect, test } from "bun:test";
import { nilaiKoreksi } from "./koreksi-tanggal";

test("tepat satu hari lebih awal dikoreksi, termasuk di batas bulan dan tahun", () => {
   expect(nilaiKoreksi("2003-11-04", "05-11-2003", false)).toEqual({ jenis: "mundur", baru: "2003-11-05" });
   expect(nilaiKoreksi("2023-12-31", "01-01-2024", false)).toEqual({ jenis: "mundur", baru: "2024-01-01" });
   expect(nilaiKoreksi("2024-02-28", "29-02-2024", false)).toEqual({ jenis: "mundur", baru: "2024-02-29" });
});

test("nilai yang sudah sama tidak disentuh, sehingga skrip aman diulang", () => {
   expect(nilaiKoreksi("2003-11-05", "05-11-2003", true)).toEqual({ jenis: "sama" });
});

test("selisih lain hanya dilaporkan", () => {
   for (const db of ["2003-11-03", "2003-11-06", "2002-11-05"]) expect(nilaiKoreksi(db, "05-11-2003", true)).toEqual({ jenis: "beda" });
});

test("kolom kosong hanya diisi bila diizinkan", () => {
   expect(nilaiKoreksi(null, "2018-10-09T00:00:00.000Z", true)).toEqual({ jenis: "isi", baru: "2018-10-09" });
   expect(nilaiKoreksi(null, "05-11-2003", false)).toEqual({ jenis: "db_kosong" });
});

test("Feeder kosong atau tidak terbaca tidak pernah mengubah data", () => {
   for (const feeder of [null, undefined, "", "31-02-2003"]) {
      expect(nilaiKoreksi("2003-11-04", feeder, true)).toEqual({ jenis: "feeder_kosong" });
      expect(nilaiKoreksi(null, feeder, true)).toEqual({ jenis: "kosong" });
   }
});
