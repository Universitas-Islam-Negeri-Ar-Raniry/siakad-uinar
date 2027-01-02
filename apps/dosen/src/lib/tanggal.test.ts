import { expect, test } from "bun:test";
import { formatHariTanggal, formatRentang, getSenin, hariIni, tambahHari } from "./tanggal";

test("hari ini mengikuti tanggal setempat", () => {
   expect(hariIni(new Date(2027, 0, 1, 0, 5))).toBe("2027-01-01");
   expect(hariIni(new Date(2027, 0, 1, 23, 55))).toBe("2027-01-01");
});

test.each([
   ["2026-12-28", "2026-12-28"],
   ["2027-01-01", "2026-12-28"],
   ["2027-01-03", "2026-12-28"],
   ["2027-01-04", "2027-01-04"],
])("Senin dari minggu %s adalah %s", (tanggal, senin) => {
   expect(getSenin(tanggal)).toBe(senin);
});

test("tambah hari melewati pergantian bulan dan tahun", () => {
   expect(tambahHari("2026-12-28", 7)).toBe("2027-01-04");
   expect(tambahHari("2027-01-04", -7)).toBe("2026-12-28");
});

test("format tanggal berbahasa Indonesia", () => {
   expect(formatHariTanggal("2027-01-01")).toBe("Jumat, 1 Januari 2027");
   expect(formatHariTanggal("2026-02-23", "short")).toBe("Senin, 23 Feb 2026");
});

test.each([
   ["2026-09-01", "2026-09-01", "1 September 2026"],
   ["2026-09-01", "2026-09-05", "1 - 5 September 2026"],
   ["2026-09-28", "2026-10-04", "28 September - 4 Oktober 2026"],
   ["2026-12-28", "2027-01-03", "28 Desember 2026 - 3 Januari 2027"],
])("rentang %s sampai %s", (mulai, selesai, hasil) => {
   expect(formatRentang(mulai, selesai)).toBe(hasil);
});
