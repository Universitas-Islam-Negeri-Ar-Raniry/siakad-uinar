import { describe, expect, test } from "bun:test";
import { selesaiLangkah, susunLangkah } from "./langkah";
import type { DetailPendaftaran, TagihanFormulir } from "./types";

const tagihan: TagihanFormulir = { nominal: 150000, batas_bayar: "2026-12-31", nomor_tagihan: null, status: "BELUM" };
const nilai = (d: ReturnType<typeof susunLangkah>) => d.map((l) => l.value);

describe("susunLangkah", () => {
   test("mandiri berbayar menyisipkan pembayaran sesudah biodata", () => {
      expect(nilai(susunLangkah({ jalur: "MANDIRI", tagihan_formulir: tagihan }))).toEqual(["biodata", "pembayaran", "berkas", "keluarga", "pendidikan", "pilihan", "finalisasi"]);
   });
   test("mandiri gratis tanpa pembayaran", () => {
      expect(nilai(susunLangkah({ jalur: "MANDIRI", tagihan_formulir: null }))).toEqual(["biodata", "berkas", "keluarga", "pendidikan", "pilihan", "finalisasi"]);
   });
   test("nasional tanpa pilihan prodi", () => {
      expect(nilai(susunLangkah({ jalur: "NASIONAL", tagihan_formulir: null }))).toEqual(["biodata", "berkas", "keluarga", "pendidikan", "finalisasi"]);
   });
});

describe("selesaiLangkah", () => {
   const d = {
      pendaftar: { finalisasi_data: "TIDAK" },
      jumlah_pilihan_wajib: 2,
      kelengkapan: { ayah: true, ibu: false, pendidikan: true, jumlah_pilihan: 1, berkas_wajib: 2, berkas_terisi: 2, foto: true, bayar_formulir: false },
   } as unknown as DetailPendaftaran;

   test("pembayaran mengikuti bayar_formulir", () => {
      expect(selesaiLangkah(d, "pembayaran")).toBe(false);
      expect(selesaiLangkah({ ...d, kelengkapan: { ...d.kelengkapan, bayar_formulir: true } }, "pembayaran")).toBe(true);
   });
   test("langkah lain", () => {
      expect(selesaiLangkah(d, "biodata")).toBe(true);
      expect(selesaiLangkah(d, "berkas")).toBe(true);
      expect(selesaiLangkah(d, "keluarga")).toBe(false);
      expect(selesaiLangkah(d, "pendidikan")).toBe(true);
      expect(selesaiLangkah(d, "pilihan")).toBe(false);
      expect(selesaiLangkah(d, "finalisasi")).toBe(false);
   });
});
