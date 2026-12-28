import { expect, test } from "bun:test";
import { akhirHariWib, periksaKedaluwarsa } from "./aturan";

// 25 Des 2026 pukul 06.00 WIB, masih 24 Des di UTC.
const kini = new Date("2026-12-24T23:00:00Z");

test("key berlaku sampai akhir hari WIB", () => {
   expect(akhirHariWib("2027-12-25").toISOString()).toBe("2027-12-25T16:59:59.999Z");
});

test("kedaluwarsa dibatasi dari hari ini sampai satu tahun, menurut tanggal WIB", () => {
   expect(periksaKedaluwarsa("2026-12-24", kini)).toBe("Tanggal kedaluwarsa sudah lewat");
   expect(periksaKedaluwarsa("2026-12-25", kini)).toBeNull();
   expect(periksaKedaluwarsa("2027-12-25", kini)).toBeNull();
   expect(periksaKedaluwarsa("2027-12-26", kini)).toBe("Masa berlaku maksimal satu tahun");
});
