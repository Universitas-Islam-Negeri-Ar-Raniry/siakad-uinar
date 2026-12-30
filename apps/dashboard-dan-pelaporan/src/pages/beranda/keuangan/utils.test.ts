import { describe, expect, test } from "bun:test";
import { keuanganContoh } from "../component/keuangan-contoh";
import { detailKeuanganContoh } from "./keuangan-contoh";
import { formatRupiah, formatSumbu, jumlahkan, titikSumbu } from "./utils";

const JUTA = 1_000_000;

describe("titikSumbu", () => {
   test("140 juta memakai kelipatan 20 juta", () => {
      expect(titikSumbu(140 * JUTA).map(formatSumbu)).toEqual(["0", "20JT", "40JT", "60JT", "80JT", "100JT", "120JT", "140JT"]);
   });

   test("langkahnya mengikuti nilai terbesar", () => {
      expect(titikSumbu(9600 * JUTA).map(formatSumbu)).toEqual(["0", "2M", "4M", "6M", "8M", "10M"]);
      expect(titikSumbu(2400 * JUTA).at(-1)).toBe(2500 * JUTA);
      expect(titikSumbu(0)).toEqual([0, JUTA]);
   });
});

test("formatRupiah menulis nominal lengkap", () => {
   expect(formatRupiah(71_000 * JUTA)).toBe("Rp 71.000.000.000");
});

test("data contoh cocok dengan card di beranda", () => {
   const kini = new Date(2026, 11, 30);
   const { periode, pendapatan, piutang } = detailKeuanganContoh(kini);
   const [lalu, , terakhir] = keuanganContoh(kini).per_periode.slice(-3);

   expect(periode).toBe(terakhir.nama);
   expect(jumlahkan(pendapatan.pmb) + jumlahkan(pendapatan.mahasiswa)).toBe(terakhir.terbayar);
   expect(jumlahkan(pendapatan.jenis)).toBe(terakhir.terbayar);
   expect(jumlahkan(piutang.mahasiswa)).toBe(terakhir.tagihan - terakhir.terbayar);
   expect(jumlahkan(piutang.tagihan)).toBe(terakhir.tagihan - terakhir.terbayar);
   expect(pendapatan.lalu.pmb + pendapatan.lalu.mahasiswa).toBe(lalu.terbayar);
   expect(piutang.lalu).toBe(lalu.tagihan - lalu.terbayar);
});
