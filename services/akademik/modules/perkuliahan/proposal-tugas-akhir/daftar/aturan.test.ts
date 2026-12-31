import { describe, expect, test } from "bun:test";
import { periksaPerubahan } from "./aturan";

const dasar = {
   status_lama: "AKTIF",
   status: "AKTIF",
   catatan: null,
   topik: "Topik",
   judul: "Judul",
   punya_tugas_akhir: false,
} as const;

const kolomSalah = (ubah: Partial<Parameters<typeof periksaPerubahan>[0]>) => Object.keys(periksaPerubahan({ ...dasar, ...ubah }));

describe("periksaPerubahan", () => {
   test("membetulkan isi tanpa mengubah status", () => {
      expect(kolomSalah({})).toEqual([]);
      expect(kolomSalah({ status_lama: "DIAJUKAN", status: "DIAJUKAN" })).toEqual([]);
   });

   test("membetulkan keputusan", () => {
      expect(kolomSalah({ status_lama: "DITOLAK", status: "AKTIF" })).toEqual([]);
      expect(kolomSalah({ status: "REVISI", catatan: "Perbaiki judul" })).toEqual([]);
   });

   test("tidak bisa kembali ke Diajukan", () => {
      expect(kolomSalah({ status: "DIAJUKAN" })).toEqual(["status"]);
      expect(kolomSalah({ status_lama: null, status: "DIAJUKAN" })).toEqual(["status"]);
   });

   test("Revisi dan Ditolak wajib memakai catatan", () => {
      expect(kolomSalah({ status: "REVISI" })).toEqual(["catatan"]);
      expect(kolomSalah({ status: "DITOLAK" })).toEqual(["catatan"]);
   });

   test("mahasiswa yang sudah punya tugas akhir", () => {
      expect(kolomSalah({ punya_tugas_akhir: true })).toEqual([]);
      expect(kolomSalah({ punya_tugas_akhir: true, status: "DITOLAK", catatan: "x" })).toEqual(["status"]);
      expect(kolomSalah({ punya_tugas_akhir: true, status_lama: "REVISI", status: "REVISI", catatan: "x" })).toEqual([]);
      expect(kolomSalah({ punya_tugas_akhir: true, status_lama: "REVISI", status: "AKTIF" })).toEqual([]);
   });

   test("topik dan judul tidak boleh kosong", () => {
      expect(kolomSalah({ topik: null, judul: null })).toEqual(["topik", "judul"]);
   });
});
