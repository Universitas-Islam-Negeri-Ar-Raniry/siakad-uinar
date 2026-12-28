import { expect, test } from "bun:test";
import { labelPeriode, mapRowToFormValues, transformPayload } from "./utils";

test("labelPeriode menggabungkan periode · gelombang · jalur, melewati yang null", () => {
   expect(
      labelPeriode({
         id: "x",
         periode: { nama: "2026/2027 Ganjil" },
         gelombang: { nama: "Gelombang 1" },
         jalur_pendaftaran: { nama: "SNBP" },
      }),
   ).toBe("2026/2027 Ganjil · Gelombang 1 · SNBP");
   expect(labelPeriode({ id: "x", periode: { nama: "2026/2027 Ganjil" }, gelombang: null, jalur_pendaftaran: null })).toBe(
      "2026/2027 Ganjil",
   );
   expect(labelPeriode({ id: "x", periode: null, gelombang: null, jalur_pendaftaran: null })).toBe("x");
});

test("form ubah hanya membawa wajib", () => {
   const row = { wajib: "TIDAK", id_syarat_seleksi: "s" } as unknown as Parameters<typeof mapRowToFormValues>[0];
   expect(mapRowToFormValues(row)).toEqual({ wajib: "TIDAK" });
   expect(transformPayload({ wajib: "IYA" })).toEqual({ wajib: "IYA" });
});
