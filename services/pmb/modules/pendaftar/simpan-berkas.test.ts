import { describe, expect, test } from "bun:test";
import { kolomVerifikasiAdmin, validasiTautan } from "./simpan-berkas";

describe("validasiTautan", () => {
   test("http dan https diterima", () => {
      expect(validasiTautan("https://contoh.id/berkas")).toBeNull();
      expect(validasiTautan("http://contoh.id")).toBeNull();
   });
   test("tanpa skema, berspasi, atau kosong ditolak", () => {
      const pesan = "Isi tautan yang diawali http:// atau https://.";
      expect(validasiTautan("contoh.id")).toBe(pesan);
      expect(validasiTautan("https://contoh .id")).toBe(pesan);
      expect(validasiTautan("")).toBe(pesan);
   });
   test("lebih dari 500 karakter ditolak", () => expect(validasiTautan(`https://${"a".repeat(500)}`)).toBe("Isi tautan yang diawali http:// atau https://."));
});

test("kolomVerifikasiAdmin: langsung valid atas nama admin", () => {
   const waktu = new Date("2026-12-16T03:00:00Z");
   expect(kolomVerifikasiAdmin("admin", waktu)).toEqual({
      status_verifikasi: "VALID",
      catatan_verifikasi: null,
      diverifikasi_oleh: "admin",
      diverifikasi_pada: waktu,
   });
});
