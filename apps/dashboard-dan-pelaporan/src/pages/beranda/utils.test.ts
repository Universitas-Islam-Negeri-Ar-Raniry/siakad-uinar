import { describe, expect, test } from "bun:test";
import { filterDariUrl, formatPersen, susunPeringatan, type Dashboard, type OpsiFilter } from "./utils";

const opsi: OpsiFilter = {
   periode: [
      { id_periode: 20252, nama: "2025/2026 Genap" },
      { id_periode: 20251, nama: "2025/2026 Ganjil" },
   ],
   default_id_periode: 20252,
   fakultas: [{ id: "f1", nama: "Fakultas A", program_studi: [{ id: "p1", nama: "S1 A" }] }],
};

const url = (teks: string) => filterDariUrl(new URLSearchParams(teks), opsi);

describe("filterDariUrl", () => {
   test("bawaan: periode aktif tanpa fakultas/prodi", () => {
      expect(url("")).toEqual({ id_periode: 20252, unit: null });
   });

   test("membaca periode, fakultas, dan prodi", () => {
      expect(url("periode=20251&unit=fakultas:f1")).toEqual({ id_periode: 20251, unit: "fakultas:f1" });
      expect(url("unit=prodi:p1").unit).toBe("prodi:p1");
   });

   test("nilai yang tidak dikenal diabaikan", () => {
      expect(url("periode=abc&unit=prodi:x")).toEqual({ id_periode: 20252, unit: null });
   });
});

describe("formatPersen", () => {
   test("tanda pisah bila pembagi nol, dan tidak membulatkan yang kecil menjadi 0%", () => {
      expect(formatPersen(0, 0)).toBe("—");
      expect(formatPersen(1, 20597)).toBe("<0,1%");
      expect(formatPersen(1, 2)).toBe("50%");
      expect(formatPersen(0, 5)).toBe("0%");
      expect(formatPersen(9999, 10000)).toBe(">99,9%");
   });
});

describe("susunPeringatan", () => {
   const data = {
      periode: { id_periode: 20252, nama: "2025/2026 Genap", status: "selesai" },
      akreditasi: { total: 3, belum_diisi: 0, berakhir: [], segera_berakhir: [] },
   } as unknown as Dashboard;

   test("kosong bila tidak ada masalah", () => {
      expect(susunPeringatan(data)).toEqual([]);
   });

   test("periode berjalan dan akreditasi bermasalah", () => {
      const prodi = [{ nama: "S1 A", tanggal: "2025-01-01" }];
      const hasil = susunPeringatan({
         ...data,
         periode: { ...data.periode, status: "berjalan" },
         akreditasi: { ...data.akreditasi, belum_diisi: 2, berakhir: prodi, segera_berakhir: prodi },
      });
      expect(hasil.map((item) => item.id)).toEqual(["akreditasi-berakhir", "akreditasi-segera", "akreditasi-kosong", "periode"]);
   });
});
