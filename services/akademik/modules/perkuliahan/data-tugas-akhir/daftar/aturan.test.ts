import { expect, test } from "bun:test";
import { bacaKeputusan } from "./aturan";

test("menyetujui menghapus catatan lama", () => {
   expect(bacaKeputusan("SETUJU", "x")).toEqual({ nilai: "IYA", catatan: null });
});

test("menolak wajib disertai catatan yang berisi", () => {
   expect(bacaKeputusan("TOLAK", "  buram ")).toEqual({ nilai: "TIDAK", catatan: "buram" });
   expect(bacaKeputusan("TOLAK", "   ")).toBeNull();
   expect(bacaKeputusan("TOLAK")).toBeNull();
});

test("membatalkan keputusan mengembalikan status menunggu", () => {
   expect(bacaKeputusan("BATAL", "x")).toEqual({ nilai: "TIDAK", catatan: null });
});
