import { describe, expect, test } from "bun:test";
import { alasanTolakPerbaikan, berkasUntukPendaftar, fotoUntukKlien, validasiBatasPerbaikan, validasiVerifikasi } from "./verifikasi-berkas";

describe("validasiVerifikasi", () => {
   test("VALID tanpa catatan lolos", () => {
      expect(validasiVerifikasi({ status: "VALID" })).toEqual({});
   });

   test("TIDAK_VALID dengan catatan kosong ditolak", () => {
      expect(validasiVerifikasi({ status: "TIDAK_VALID", catatan: "   " })).toHaveProperty("catatan");
   });

   test("catatan lebih dari 500 karakter ditolak", () => {
      expect(validasiVerifikasi({ status: "TIDAK_VALID", catatan: "x".repeat(501) }).catatan).toContain("maksimal 500");
   });

   test("TIDAK_VALID dengan catatan lolos", () => {
      expect(validasiVerifikasi({ status: "TIDAK_VALID", catatan: "Ijazah buram" })).toEqual({});
   });
});

describe("alasanTolakPerbaikan", () => {
   const batas = "2026-12-20";
   const TIDAK_PERLU = "Berkas ini tidak dalam status perlu perbaikan.";

   test("TIDAK_VALID pada hari terakhir boleh", () => {
      expect(alasanTolakPerbaikan({ wajib: "IYA", status: "TIDAK_VALID", batas, hari: "2026-12-20" })).toBeNull();
   });

   test("TIDAK_VALID sehari setelah batas ditolak", () => {
      expect(alasanTolakPerbaikan({ wajib: "IYA", status: "TIDAK_VALID", batas, hari: "2026-12-21" })).toBe(
         "Batas perbaikan berkas sudah lewat.",
      );
   });

   test("berkas wajib yang belum ada boleh diunggah", () => {
      expect(alasanTolakPerbaikan({ wajib: "IYA", status: null, batas, hari: "2026-12-15" })).toBeNull();
   });

   test("berkas opsional yang belum ada tidak boleh", () => {
      expect(alasanTolakPerbaikan({ wajib: "TIDAK", status: null, batas, hari: "2026-12-15" })).toBe(TIDAK_PERLU);
   });

   test("berkas MENUNGGU (sudah diunggah ulang) tidak boleh diganti lagi", () => {
      expect(alasanTolakPerbaikan({ wajib: "IYA", status: "MENUNGGU", batas, hari: "2026-12-15" })).toBe(TIDAK_PERLU);
   });

   test("berkas VALID tidak boleh diganti", () => {
      expect(alasanTolakPerbaikan({ wajib: "IYA", status: "VALID", batas, hari: "2026-12-15" })).toBe(TIDAK_PERLU);
   });

   test("batas kosong berarti perbaikan tidak dibuka", () => {
      expect(alasanTolakPerbaikan({ wajib: "IYA", status: "TIDAK_VALID", batas: null, hari: "2026-12-15" })).toBe(
         "Masa perbaikan berkas tidak dibuka.",
      );
   });
});

describe("validasiBatasPerbaikan", () => {
   test("batas sebelum akhir finalisasi ditolak", () => {
      expect(
         validasiBatasPerbaikan({ tanggal_akhir_finalisasi: "2026-12-20", tanggal_akhir_perbaikan_berkas: "2026-12-19" }),
      ).toHaveProperty("tanggal_akhir_perbaikan_berkas");
   });

   test("batas sama dengan akhir finalisasi lolos", () => {
      expect(validasiBatasPerbaikan({ tanggal_akhir_finalisasi: "2026-12-20", tanggal_akhir_perbaikan_berkas: "2026-12-20" })).toEqual({});
   });

   test("batas kosong lolos", () => {
      expect(validasiBatasPerbaikan({ tanggal_akhir_finalisasi: "2026-12-20", tanggal_akhir_perbaikan_berkas: null })).toEqual({});
   });
});

describe("berkasUntukPendaftar", () => {
   test("hanya kirim kolom yang boleh dilihat pendaftar", () => {
      const hasil = berkasUntukPendaftar({
         id: "b1",
         nama_berkas: "ijazah.pdf",
         mime_type: "application/pdf",
         link: null,
         diperbarui: "2026-12-12T01:00:00.000Z",
         status_verifikasi: "TIDAK_VALID",
         catatan_verifikasi: "Buram",
         diverifikasi_oleh: "admin.pmb",
         diverifikasi_pada: "2026-12-12T02:00:00.000Z",
         riwayat: [{ user_modified: "admin.pmb" }],
      });
      expect(hasil).toEqual({
         nama_berkas: "ijazah.pdf",
         mime_type: "application/pdf",
         link: null,
         diperbarui: "2026-12-12T01:00:00.000Z",
         status_verifikasi: "TIDAK_VALID",
         catatan_verifikasi: "Buram",
      });
   });

   test("berkas belum ada tetap null", () => expect(berkasUntukPendaftar(null)).toBeNull());
});

describe("fotoUntukKlien", () => {
   test("tanpa tautan Drive dan verifikator", () => {
      const hasil = fotoUntukKlien({
         foto_link_view: "https://drive.google.com/file/d/abcdefghijkl/view",
         foto_mime_type: "image/jpeg",
         foto_diperbarui: new Date("2026-12-12T01:02:03.000Z"),
         status_verifikasi_foto: "TIDAK_VALID",
         catatan_verifikasi_foto: "Buram",
         foto_diverifikasi_oleh: "admin.pmb",
      });
      expect(hasil).toEqual({
         ada: true,
         mime_type: "image/jpeg",
         diperbarui: "2026-12-12T01:02:03.000Z",
         status_verifikasi: "TIDAK_VALID",
         catatan_verifikasi: "Buram",
      });
      expect(JSON.stringify(hasil)).not.toContain("drive.google");
      expect(JSON.stringify(hasil)).not.toContain("admin.pmb");
   });

   test("tanpa foto", () => {
      expect(
         fotoUntukKlien({
            foto_link_view: null,
            foto_mime_type: null,
            foto_diperbarui: null,
            status_verifikasi_foto: null,
            catatan_verifikasi_foto: null,
            foto_diverifikasi_oleh: null,
         }),
      ).toEqual({ ada: false, mime_type: null, diperbarui: null, status_verifikasi: null, catatan_verifikasi: null });
   });
});
