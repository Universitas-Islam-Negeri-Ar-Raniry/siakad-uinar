import { expect, test } from "bun:test";
import { bacaAwalan, buatKunci, cocokkanHash, kunciAktif } from "./api-kunci";

test("key baru sesuai format dan cocok dengan hash-nya", () => {
   const { kunci, awalan, hash } = buatKunci();

   expect(kunci).toMatch(/^siakad_[0-9a-f]{8}_[A-Za-z0-9_-]{43}$/);
   expect(bacaAwalan(kunci)).toBe(awalan);
   expect(hash).toHaveLength(64);
   expect(cocokkanHash(kunci, hash)).toBe(true);
   expect(cocokkanHash(`${kunci}x`, hash)).toBe(false);
});

test("hash tersimpan yang rusak dianggap tidak cocok", () => {
   expect(cocokkanHash(buatKunci().kunci, "abc")).toBe(false);
});

test("format salah ditolak", () => {
   for (const nilai of [undefined, "", "siakad_", ["a"], "lain_a1b2c3d4_x"]) {
      expect(bacaAwalan(nilai)).toBeNull();
   }
});

test("key mati tepat saat kedaluwarsa atau setelah dicabut", () => {
   const kini = new Date("2026-12-25T00:00:00Z");

   expect(kunciAktif({ dicabut_pada: null, kedaluwarsa_pada: "2026-12-25T00:00:01Z" }, kini)).toBe(true);
   expect(kunciAktif({ dicabut_pada: null, kedaluwarsa_pada: "2026-12-25T00:00:00Z" }, kini)).toBe(false);
   expect(kunciAktif({ dicabut_pada: "2026-12-24T00:00:00Z", kedaluwarsa_pada: "2027-01-01T00:00:00Z" }, kini)).toBe(false);
});

test("key tanpa batas waktu aktif sampai dicabut", () => {
   const kini = new Date("2099-12-25T00:00:00Z");

   expect(kunciAktif({ dicabut_pada: null, kedaluwarsa_pada: null }, kini)).toBe(true);
   expect(kunciAktif({ dicabut_pada: "2026-12-24T00:00:00Z", kedaluwarsa_pada: null }, kini)).toBe(false);
});
