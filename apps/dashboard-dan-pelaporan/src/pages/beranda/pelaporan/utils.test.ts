import { describe, expect, test } from "bun:test";
import { FEEDER_GAGAL, kendalaPelaporan, siakadBelumLengkap, langkahSumbu, persenPelaporan, teksPersen } from "./utils";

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
      expect(persenPelaporan({ siakad: 0, feeder: 0 })).toBeNull();
   });

   test("tidak dihitung bila AKM Siakad belum lengkap", () => {
      expect(persenPelaporan({ siakad: 2, feeder: 19_079 })).toBeNull();
      expect(persenPelaporan({ siakad: 100, feeder: 150 })).toBe(150);
      expect(persenPelaporan({ siakad: 100, feeder: 151 })).toBeNull();
   });
});

test("teksPersen", () => {
   expect([99.99, 100, 0, null].map(teksPersen)).toEqual(["99,99%", "100%", "0%", "—"]);
});

test("langkahSumbu", () => {
   expect([25, 1757, 1800, 1801, 4287].map(langkahSumbu)).toEqual([100, 100, 100, 200, 500]);
});

describe("siakadBelumLengkap", () => {
   test("selisih wajar tetap dianggap lengkap", () => {
      expect(siakadBelumLengkap({ siakad: 20597, feeder: 20681 })).toBe(false);
      expect(siakadBelumLengkap({ siakad: 56, feeder: 69 })).toBe(false);
      expect(siakadBelumLengkap({ siakad: 1184, feeder: 255 })).toBe(false);
      expect(siakadBelumLengkap({ siakad: 0, feeder: 0 })).toBe(false);
   });

   test("Feeder jauh melebihi SIAKAD berarti AKM Siakad belum lengkap", () => {
      expect(siakadBelumLengkap({ siakad: 2, feeder: 19079 })).toBe(true);
      expect(siakadBelumLengkap({ siakad: 0, feeder: 26 })).toBe(true);
   });
});

test("kendalaPelaporan", () => {
   expect(kendalaPelaporan({ siakad: 10, feeder: null })).toBe(FEEDER_GAGAL);
   expect(kendalaPelaporan({ siakad: 2, feeder: 19_079 })).toStartWith("AKM Siakad belum lengkap");
   expect(kendalaPelaporan({ siakad: 10, feeder: 10 })).toBeNull();
});
