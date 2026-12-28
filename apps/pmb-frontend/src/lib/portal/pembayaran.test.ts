import { describe, expect, test } from "bun:test";
import { tampilanTagihanFormulir } from "./pembayaran";

describe("tampilan tagihan formulir", () => {
   test("menampilkan arahan ketika tagihan kedaluwarsa", () => {
      expect(tampilanTagihanFormulir("KEDALUWARSA", "INV-123")).toEqual({
         nomorTagihan: "INV-123",
         pesanBatas: "Batas pembayaran sudah lewat. Hubungi panitia PMB untuk mendapatkan arahan.",
      });
   });

   test("memberi keterangan saat nomor tagihan belum tersedia", () => {
      expect(tampilanTagihanFormulir("BELUM", null)).toEqual({
         nomorTagihan: "Nomor tagihan akan tersedia segera",
         pesanBatas: null,
      });
   });
});
