import { describe, expect, test } from "bun:test";
import { hariIniWib, masaStudiSemester, rasio, ringkasAkreditasi, ringkasLulusan, statusPeriode } from "./hitung";

describe("hariIniWib", () => {
   test("memakai tanggal WIB, bukan UTC", () => {
      expect(hariIniWib(new Date("2026-12-27T18:00:00Z"))).toBe("2026-12-28");
   });
});

describe("statusPeriode", () => {
   const periode = { status: "AKTIF", tanggal_awal_kuliah: "2026-02-23T00:00:00.000Z", tanggal_akhir_kuliah: "2026-06-27T00:00:00.000Z" };

   test("mengikuti tanggal kuliah, termasuk hari terakhir", () => {
      expect(statusPeriode(periode, "2026-02-22")).toBe("belum_mulai");
      expect(statusPeriode(periode, "2026-06-27")).toBe("berjalan");
      expect(statusPeriode(periode, "2026-06-28")).toBe("selesai");
   });

   test("tanpa tanggal kuliah mengikuti status periode", () => {
      const kosong = { tanggal_awal_kuliah: null, tanggal_akhir_kuliah: null };
      expect(statusPeriode({ ...kosong, status: "AKTIF" }, "2026-06-28")).toBe("berjalan");
      expect(statusPeriode({ ...kosong, status: "TIDAK_AKTIF" }, "2026-06-28")).toBe("selesai");
   });
});

describe("rasio", () => {
   test("null bila pembagi nol", () => {
      expect(rasio(100, 0)).toBeNull();
      expect(rasio(100, 8)).toBe(12.5);
   });
});

describe("masaStudiSemester", () => {
   test("semester masuk ikut dihitung", () => {
      expect(masaStudiSemester(20221, 20252)).toBe(8);
      expect(masaStudiSemester(20252, 20252)).toBe(1);
   });
});

describe("ringkasAkreditasi", () => {
   const prodi = (nama: string, peringkat: string | null, berakhir: string | null) => ({
      nama,
      tingkat_pend: { jenjang: "S1" },
      akreditasi_program_studi: {
         tanggal_berakhir_akreditasi: berakhir && `${berakhir}T00:00:00.000Z`,
         akreditasi: peringkat ? { nama: peringkat } : null,
      },
   });

   test("mengelompokkan peringkat dan memisahkan yang berakhir, segera berakhir, dan belum diisi", () => {
      const hasil = ringkasAkreditasi(
         [
            prodi("Lewat", "Unggul", "2026-12-27"),
            prodi("Hari ini", "Unggul", "2026-12-28"),
            prodi("Tepat setahun", "B", "2027-12-28"),
            prodi("Masih lama", "B", "2027-12-29"),
            prodi("Kosong", null, null),
            { nama: "Tanpa baris", tingkat_pend: { jenjang: "S2" }, akreditasi_program_studi: null },
         ],
         "2026-12-28",
      );

      expect(hasil.total).toBe(6);
      expect(hasil.per_peringkat).toEqual([
         { peringkat: "Unggul", jumlah: 2 },
         { peringkat: "B", jumlah: 2 },
      ]);
      expect(hasil.berakhir.map((item) => item.nama)).toEqual(["S1 Lewat"]);
      expect(hasil.segera_berakhir.map((item) => item.nama)).toEqual(["S1 Hari ini", "S1 Tepat setahun"]);
      expect(hasil.belum_diisi).toBe(2);
   });

   test("urutan peringkat tetap, bukan menurut jumlah", () => {
      const hasil = ringkasAkreditasi(
         [prodi("a", "B", null), prodi("b", "B", null), prodi("c", "Unggul", null), prodi("d", "Peringkat baru", null)],
         "2026-12-28",
      );
      expect(hasil.per_peringkat.map((item) => item.peringkat)).toEqual(["Unggul", "B", "Peringkat baru"]);
   });
});

describe("ringkasLulusan", () => {
   const lulus = (jenjang: string, batas: number, masuk: number, ipk: number | null) => ({
      ipk,
      riwayat_pendidikan: { id_periode_masuk: masuk, program_studi: { tingkat_pend: { jenjang, masa_studi: batas } } },
   });

   test("dihitung per jenjang dengan urutan tetap", () => {
      const hasil = ringkasLulusan([lulus("S2", 4, 20241, 3.9), lulus("S1", 8, 20221, 3.5), lulus("S1", 8, 20212, 3)], 20252);

      expect(hasil.jumlah).toBe(3);
      expect(hasil.per_jenjang).toEqual([
         { jenjang: "S1", jumlah: 2, rerata_ipk: 3.25, rerata_masa_studi: 8.5, batas_masa_studi: 8, tepat_waktu: 1, terhitung: 2 },
         { jenjang: "S2", jumlah: 1, rerata_ipk: 3.9, rerata_masa_studi: 4, batas_masa_studi: 4, tepat_waktu: 1, terhitung: 1 },
      ]);
   });

   test("IPK kosong dan masa studi di bawah satu semester tidak ikut dirata-rata", () => {
      const [baris] = ringkasLulusan([lulus("S1", 8, 20261, null)], 20252).per_jenjang;
      expect(baris).toMatchObject({ jumlah: 1, rerata_ipk: null, rerata_masa_studi: null, tepat_waktu: 0, terhitung: 0 });
   });

   test("tanpa lulusan", () => {
      expect(ringkasLulusan([], 20252)).toEqual({ jumlah: 0, per_jenjang: [] });
   });
});
