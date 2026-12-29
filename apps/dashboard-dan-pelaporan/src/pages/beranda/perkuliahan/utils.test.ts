import { describe, expect, test } from "bun:test";
import { persenIndikator, persenPekan, teksPersen } from "./utils";

describe("persenIndikator", () => {
   test("dua desimal, null bila tidak tercatat atau tanpa pembagi", () => {
      expect(persenIndikator({ nilai: 140, total: 150 })).toBe(93.33);
      expect(persenIndikator({ nilai: 0, total: 0 })).toBeNull();
      expect(persenIndikator(null)).toBeNull();
   });

   test("ditulis dengan koma desimal", () => {
      expect(teksPersen(0)).toBe("0,00%");
      expect(teksPersen(null)).toBe("—");
   });
});

describe("persenPekan", () => {
   test("pekan yang belum berjalan dan pekan tanpa kelas dikosongkan", () => {
      const pekan = [
         { pekan: 1, nilai: 36, total: 45 },
         { pekan: 2, nilai: 0, total: 0 },
         { pekan: 3, nilai: 0, total: 45 },
         { pekan: 4, nilai: 0, total: 45 },
      ];
      expect(persenPekan(pekan, 3)).toEqual([80, null, 0, null]);
   });
});
