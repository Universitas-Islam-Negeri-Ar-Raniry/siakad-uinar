import { afterEach, expect, test } from "bun:test";
import { parseFeederDate } from "./feeder-date";

const TZ_AWAL = process.env.TZ;

afterEach(() => {
   if (TZ_AWAL === undefined) delete process.env.TZ;
   else process.env.TZ = TZ_AWAL;
});

for (const zona of ["Asia/Jakarta", "UTC", "America/New_York"]) {
   test(`DD-MM-YYYY tetap tanggal yang sama dalam UTC pada TZ=${zona}`, () => {
      process.env.TZ = zona;

      expect(parseFeederDate("05-11-2003")?.toISOString()).toBe("2003-11-05T00:00:00.000Z");
      expect(parseFeederDate("01-01-2024")?.toISOString()).toBe("2024-01-01T00:00:00.000Z");
      expect(parseFeederDate("29-02-2024")?.toISOString()).toBe("2024-02-29T00:00:00.000Z");
   });
}

test("format ISO dari bln_awal_bimbingan dan bln_akhir_bimbingan diterima", () => {
   expect(parseFeederDate("2018-10-09T00:00:00.000Z")?.toISOString()).toBe("2018-10-09T00:00:00.000Z");
});

test("tanggal mustahil menjadi null", () => {
   for (const nilai of ["31-02-2003", "29-02-2023", "00-00-0000", "01-13-2003", "01-01-0001"]) expect(parseFeederDate(nilai)).toBeNull();
});

test("nilai kosong atau format asing menjadi null", () => {
   for (const nilai of [null, undefined, "", "-", "05/11/2003", "abc", "2018-10-09T17:00:00.000Z"]) expect(parseFeederDate(nilai)).toBeNull();
});
