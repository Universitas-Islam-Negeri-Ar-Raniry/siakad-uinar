import { describe, expect, test } from "bun:test";
import { langkahSumbu, persenPerubahan, urutkan } from "./utils";

describe("persenPerubahan", () => {
   test("dua desimal terhadap periode lalu", () => {
      expect(persenPerubahan(2.5, 3.38)).toBe(-26.04);
      expect(persenPerubahan(0.07, 3.24)).toBe(-97.84);
   });

   test("dari nol naik 100%, tanpa pembanding null", () => {
      expect(persenPerubahan(207, 0)).toBe(100);
      expect(persenPerubahan(0, 0)).toBe(0);
      expect(persenPerubahan(3, null)).toBeNull();
      expect(persenPerubahan(null, 3)).toBeNull();
   });
});

describe("urutkan", () => {
   const baris = [
      { nama: "C", nilai: 2 },
      { nama: "B", nilai: null },
      { nama: "D", nilai: 5 },
      { nama: "A", nilai: 2 },
   ];
   const nama = (arah: "naik" | "turun") => urutkan(baris, (item) => item.nilai, arah).map((item) => item.nama);

   test("nilai kosong selalu di akhir, nilai sama menurut nama", () => {
      expect(nama("turun")).toEqual(["D", "A", "C", "B"]);
      expect(nama("naik")).toEqual(["A", "C", "D", "B"]);
   });

   test("teks menurut abjad", () => {
      expect(urutkan(baris, (item) => item.nama, "turun").map((item) => item.nama)).toEqual(["D", "C", "B", "A"]);
   });
});

describe("langkahSumbu", () => {
   test("paling banyak sepuluh langkah", () => {
      expect([0, 7, 14, 60, 100, 473].map(langkahSumbu)).toEqual([1, 1, 2, 10, 10, 50]);
   });
});
