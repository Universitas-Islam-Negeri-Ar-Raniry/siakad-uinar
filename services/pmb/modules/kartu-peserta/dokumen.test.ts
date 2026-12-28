import { test, expect, describe } from "bun:test";
import { KOP_INSTITUSI, buatPdf } from "../../lib/pdf";
import { dokumenDaftarHadir, dokumenKartu, jamRentang, tanggalPanjang } from "./dokumen";

const kartu = {
   periode: "PMB 2026",
   kode_pendaftar: "PMB-2026-0012",
   nama: "Ahmad",
   jenis_program: "Reguler",
   prodi: ["Teknik Informatika"],
   foto: null,
   tahapan: [{ nama: "Tes Tertulis", tanggal: "2026-12-20", jam: "08.00–10.00 WIB", ruang: "Ruang A" }],
};

describe("dokumen kartu peserta", () => {
   test("memuat identitas dan kop", () => {
      const json = JSON.stringify(dokumenKartu(kartu));
      expect(json).toContain("PMB-2026-0012");
      expect(json).toContain("Ahmad");
      expect(json).toContain("Tes Tertulis");
      expect(json).toContain("Ruang A");
      expect(json).toContain(KOP_INSTITUSI[0]);
   });
   test("memuat judul dan catatan kartu", () => {
      const json = JSON.stringify(dokumenKartu(kartu));
      expect(json).toContain("Kartu Peserta Seleksi PMB");
      expect(json).toContain("Bawa kartu ini dan identitas asli");
   });
   test("foto kosong tetap menghasilkan PDF", async () => {
      expect(JSON.stringify(dokumenKartu(kartu))).toContain("Foto tidak tersedia");
      expect((await buatPdf(dokumenKartu(kartu))).subarray(0, 4).toString()).toBe("%PDF");
   });
   test("daftar hadir memiliki header berulang untuk 60 peserta", async () => {
      const peserta = Array.from({ length: 60 }, (_, i) => ({
         kode_pendaftar: `PMB-${String(i + 1).padStart(4, "0")}`,
         nama: `Peserta ${i + 1}`,
         foto: null,
      }));
      const doc = dokumenDaftarHadir({
         periode: "PMB 2026",
         jenis_program: "Reguler",
         tahapan: "Tes Tertulis",
         tanggal: "2026-12-20",
         jam: "08.00–10.00 WIB",
         ruang: "Ruang A",
         peserta,
      });
      const table = (doc.content as Array<{ table?: { headerRows?: number; dontBreakRows?: boolean; body?: unknown[] } }>)[2]?.table;
      expect(table).toBeDefined();
      expect(table!.headerRows).toBe(1);
      expect(table!.dontBreakRows).toBe(true);
      expect(table!.body!.length).toBe(61);
      expect((await buatPdf(doc)).subarray(0, 4).toString()).toBe("%PDF");
   });
});

describe("format tanggal dan jam", () => {
   test("tanggal panjang bahasa Indonesia", () => expect(tanggalPanjang("2026-12-20T00:00:00.000Z")).toBe("20 Desember 2026"));
   test("rentang tanggal", () => expect(tanggalPanjang("2026-12-20", "2026-12-21")).toBe("20 Desember 2026 – 21 Desember 2026"));
   test("tanggal sama tidak diulang", () => expect(tanggalPanjang("2026-12-20", "2026-12-20")).toBe("20 Desember 2026"));
   test("jam WIB dari kolom time", () =>
      expect(jamRentang("1970-01-01T08:00:00.000Z", new Date("1970-01-01T10:30:00.000Z"))).toBe("08.00–10.30 WIB"));
});
