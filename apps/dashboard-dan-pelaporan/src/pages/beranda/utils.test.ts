import { describe, expect, test } from "bun:test";
import {
   filterDariUrl,
   formatPersen,
   formatTahun,
   hitungPerubahan,
   levelPerguruanTinggi,
   ringkasPeriode,
   skalaSumbu,
   susunPeringatan,
   kelompokAkreditasi,
   susunTingkatAkreditasi,
   tingkatCapaian,
   urutkanStatus,
   type Dashboard,
   type OpsiFilter,
   persenPerubahan,
   urutkan,
} from "./utils";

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

describe("urutkanStatus", () => {
   test("urutan tetap, status yang tidak dikenal di akhir", () => {
      expect(urutkanStatus([{ id: "X" }, { id: "C" }, { id: "N" }, { id: "A" }]).map((item) => item.id)).toEqual(["A", "N", "C", "X"]);
   });
});

describe("tingkatCapaian", () => {
   test("batas 75% dan 85%, mengikuti angka yang tampil", () => {
      expect(tingkatCapaian(85, 100)).toBe("baik");
      expect(tingkatCapaian(849, 1000)).toBe("cukup");
      expect(tingkatCapaian(75, 100)).toBe("cukup");
      expect(tingkatCapaian(7496, 10000)).toBe("cukup");
      expect(tingkatCapaian(749, 1000)).toBe("rendah");
   });
});

describe("levelPerguruanTinggi", () => {
   test("mengikuti peringkat, dan 0 bila belum diisi atau sudah lewat", () => {
      const level = (peringkat: string | null, tanggal_berakhir: string | null) =>
         levelPerguruanTinggi({ peringkat, tanggal_berakhir }, "2026-12-28");

      expect(level("Unggul", "2028-10-24")).toBe(3);
      expect(level("Baik Sekali", "2026-12-28")).toBe(2);
      expect(level("Baik", null)).toBe(1);
      expect(level("Unggul", "2026-12-27")).toBe(0);
      expect(level(null, null)).toBe(0);
      expect(levelPerguruanTinggi(null, "2026-12-28")).toBe(0);
   });
});

describe("susunTingkatAkreditasi", () => {
   test("peringkat baku selalu tampil, peringkat lama dan yang belum diisi hanya bila ada", () => {
      const dasar = { perguruan_tinggi: null, berakhir: [], segera_berakhir: [], per_prodi: [] };
      const per_peringkat = [
         { peringkat: "Unggul", jumlah: 17 },
         { peringkat: "B", jumlah: 2 },
      ];

      expect(susunTingkatAkreditasi({ ...dasar, total: 61, per_peringkat, kedaluwarsa: 16, belum_diisi: 26 })).toEqual([
         { nama: "Unggul", jumlah: 17, level: 3 },
         { nama: "Baik Sekali", jumlah: 0, level: 2 },
         { nama: "Baik", jumlah: 0, level: 1 },
         { nama: "B (peringkat lama)", jumlah: 2, level: 2 },
         { nama: "Kedaluwarsa", jumlah: 16, level: 0 },
         { nama: "Belum diisi", jumlah: 26, level: 0 },
      ]);
      expect(susunTingkatAkreditasi({ ...dasar, total: 0, per_peringkat: [], kedaluwarsa: 0, belum_diisi: 0 })).toHaveLength(4);
   });
});

test("kelompokAkreditasi memakai nama kelompok yang sama dengan susunTingkatAkreditasi", () => {
   const kelompok = [
      { peringkat: "Unggul", kondisi: "berlaku" },
      { peringkat: "B", kondisi: "segera_berakhir" },
      { peringkat: "Unggul", kondisi: "kedaluwarsa" },
      { peringkat: null, kondisi: "belum_diisi" },
   ] as const;
   expect(kelompok.map(kelompokAkreditasi)).toEqual(["Unggul", "B (peringkat lama)", "Kedaluwarsa", "Belum diisi"]);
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

describe("skalaSumbu", () => {
   test("dibulatkan ke atas ke kelipatan langkah, minimal satu langkah", () => {
      expect(skalaSumbu([92, 71], 20)).toEqual({ min: 0, max: 100, tickAmount: 5 });
      expect(skalaSumbu([40], 20)).toEqual({ min: 0, max: 40, tickAmount: 2 });
      expect(skalaSumbu([], 20)).toEqual({ min: 0, max: 20, tickAmount: 1 });
   });
});

describe("ringkasPeriode", () => {
   test("tahun akademik diringkas, bentuk lain dibiarkan", () => {
      expect(ringkasPeriode("2026/2027 Ganjil")).toBe("2026 Ganjil");
      expect(ringkasPeriode("Ganjil 2026")).toBe("Ganjil 2026");
   });
});

describe("hitungPerubahan", () => {
   test("turun, naik, tetap, dan tanpa pembanding", () => {
      expect(hitungPerubahan(80, 100)).toBe(-20);
      expect(hitungPerubahan(150, 100)).toBe(50);
      expect(hitungPerubahan(100, 100)).toBe(0);
      expect(hitungPerubahan(5, 0)).toBeNull();
   });
});

describe("formatTahun", () => {
   test("semester diubah menjadi tahun dengan satu desimal", () => {
      expect(formatTahun(8.64)).toBe("4,3");
      expect(formatTahun(8)).toBe("4");
      expect(formatTahun(null)).toBe("—");
   });
});

describe("persenPerubahan", () => {
   test("dua desimal terhadap periode lalu", () => {
      expect(persenPerubahan(2.5, 3.38)).toBe(-26.04);
      expect(persenPerubahan(0.07, 3.24)).toBe(-97.84);
   });

   test("dari nol naik 100%, tanpa pembanding null", () => {
      expect(persenPerubahan(207, 0)).toBe(100);
      expect(persenPerubahan(0, 0)).toBe(0);
      expect(persenPerubahan(3, null)).toBeNull();
      expect(persenPerubahan(null, 3)).toBeNull();
   });
});

describe("urutkan", () => {
   const baris = [
      { nama: "C", nilai: 2 },
      { nama: "B", nilai: null },
      { nama: "D", nilai: 5 },
      { nama: "A", nilai: 2 },
   ];
   const nama = (arah: "naik" | "turun") => urutkan(baris, (item) => item.nilai, arah).map((item) => item.nama);

   test("nilai kosong selalu di akhir, nilai sama menurut nama", () => {
      expect(nama("turun")).toEqual(["D", "A", "C", "B"]);
      expect(nama("naik")).toEqual(["A", "C", "D", "B"]);
   });

   test("teks menurut abjad", () => {
      expect(urutkan(baris, (item) => item.nama, "turun").map((item) => item.nama)).toEqual(["D", "C", "B", "A"]);
   });
});
