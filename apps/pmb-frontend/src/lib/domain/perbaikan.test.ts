import { describe, expect, test } from "bun:test";
import { pesanPerbaikan, pesanSesudahSimpanBiodata } from "./perbaikan";

test("tidak ada yang perlu diperbaiki", () => expect(pesanPerbaikan(0, "2026-12-20", "2026-12-15")).toBeNull());
test("masih dalam batas", () =>
   expect(pesanPerbaikan(2, "2026-12-20", "2026-12-15")).toBe("2 berkas perlu diperbaiki sebelum 20 Desember 2026."));
test("hari terakhir masih boleh", () =>
   expect(pesanPerbaikan(1, "2026-12-20", "2026-12-20")).toBe("1 berkas perlu diperbaiki sebelum 20 Desember 2026."));
test("batas sudah lewat", () =>
   expect(pesanPerbaikan(1, "2026-12-20", "2026-12-21")).toBe("Batas perbaikan berkas sudah lewat. Hubungi panitia PMB."));
test("perbaikan tidak dibuka", () =>
   expect(pesanPerbaikan(1, null, "2026-12-15")).toBe("1 berkas perlu diperbaiki. Hubungi panitia PMB untuk jadwal perbaikan."));

import { pesanFotoBelumAda } from "./perbaikan";
test("foto belum ada tanpa batas", () =>
   expect(pesanFotoBelumAda(true)).toBe("Pas foto belum diunggah. Unggah pas foto di tab Biodata agar berkas dapat diverifikasi."));
test("foto sudah ada", () => expect(pesanFotoBelumAda(false)).toBeNull());

describe("pesanSesudahSimpanBiodata", () => {
   test("tanpa foto: biodata tersimpan, minta unggah foto", () => {
      expect(pesanSesudahSimpanBiodata(false)).toBe("Biodata tersimpan. Unggah pas foto di bawah untuk lanjut ke berkas administrasi.");
   });
   test("sudah ada foto: tidak ada pesan", () => {
      expect(pesanSesudahSimpanBiodata(true)).toBeNull();
   });
});
