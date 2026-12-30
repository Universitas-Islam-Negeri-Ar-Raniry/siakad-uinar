import { describe, expect, test } from "bun:test";
import { langkahSumbu, persenPelaporan, teksPersen } from "./utils";

describe("persenPelaporan", () => {
   test("AKM Feeder dibagi AKM Siakad", () => {
      expect(persenPelaporan({ siakad: 800, feeder: 799 })).toBe(99.88);
      expect(persenPelaporan({ siakad: 10, feeder: 0 })).toBe(0);
      expect(persenPelaporan({ siakad: 517, feeder: 562 })).toBe(108.7);
   });

   test("selisih kecil tidak dibulatkan menjadi 100", () => {
      expect(persenPelaporan({ siakad: 100_000, feeder: 99_999 })).toBe(99.99);
      expect(persenPelaporan({ siakad: 100_000, feeder: 100_001 })).toBe(100.01);
      expect(persenPelaporan({ siakad: 5, feeder: 5 })).toBe(100);
   });

   test("kosong bila tidak bisa dihitung", () => {
      expect(persenPelaporan({ siakad: 10, feeder: null })).toBeNull();
      expect(persenPelaporan({ siakad: 0, feeder: 3 })).toBeNull();
   });
});

test("teksPersen", () => {
   expect([99.99, 100, 0, null].map(teksPersen)).toEqual(["99,99%", "100%", "0%", "—"]);
});

test("langkahSumbu", () => {
   expect([25, 1757, 1800, 1801, 4287].map(langkahSumbu)).toEqual([100, 100, 100, 200, 500]);
});
