import { expect, test } from "bun:test";
import { kelompokkanMengulang, type PengambilanMatakuliah } from "./mk-mengulang";

const ambil = (
   id: string,
   id_periode: number,
   nilai_huruf: string | null,
   is_lulus: PengambilanMatakuliah["is_lulus"],
): PengambilanMatakuliah => ({
   id_periode,
   periode: `Periode ${id_periode}`,
   nilai_huruf,
   is_lulus,
   matakuliah: { id, kode: id.toUpperCase(), nama: `MK ${id}`, sks: 3 },
});

test("hanya mata kuliah yang diambil pada lebih dari satu periode", () => {
   const hasil = kelompokkanMengulang([
      ambil("b", 20241, "B", "LULUS"),
      ambil("b", 20231, "E", "TIDAK_LULUS"),
      ambil("a", 20231, "A", "LULUS"),
      ambil("c", 20231, "A", "LULUS"),
      ambil("c", 20231, "A", "LULUS"),
   ]);

   expect(hasil.map((item) => item.id)).toEqual(["b"]);
   expect(hasil[0].riwayat).toEqual([
      { id_periode: 20231, periode: "Periode 20231", nilai_huruf: "E" },
      { id_periode: 20241, periode: "Periode 20241", nilai_huruf: "B" },
   ]);
});

test("hasil lulus bila salah satu pengambilan lulus, walau yang terakhir gagal", () => {
   expect(kelompokkanMengulang([ambil("a", 20231, "C", "LULUS"), ambil("a", 20241, "E", "TIDAK_LULUS")])[0].hasil).toBe("LULUS");
   expect(kelompokkanMengulang([ambil("a", 20231, "E", "TIDAK_LULUS"), ambil("a", 20241, null, null)])[0].hasil).toBe("TIDAK_LULUS");
});

test("nilai kosong tidak dianggap tidak lulus", () => {
   const [item] = kelompokkanMengulang([
      ambil("a", 20231, "", "TIDAK_LULUS"),
      ambil("a", 20232, " - ", "TIDAK_LULUS"),
      ambil("a", 20241, null, null),
   ]);

   expect(item.hasil).toBeNull();
   expect(item.riwayat.map((riwayat) => riwayat.nilai_huruf)).toEqual([null, null, null]);
});
