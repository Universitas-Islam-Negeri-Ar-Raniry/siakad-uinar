import { expect, test } from "bun:test";
import { galatNilai, isianAwal, judulHalaman, nomorHalaman, nomorWhatsApp, perubahanNilai, tabDariUrl, tautanWhatsApp, type TahapanPeserta } from "./utils";

test("nomorWhatsApp menormalkan format lokal", () => {
   expect(nomorWhatsApp("0812-3456-7890")).toBe("6281234567890");
   expect(nomorWhatsApp("+62 812 3456 7890")).toBe("6281234567890");
   expect(nomorWhatsApp("6281234567890")).toBe("6281234567890");
   expect(nomorWhatsApp("81234567890")).toBe("6281234567890");
});

test("nomorWhatsApp kosong atau terlalu pendek → null", () => {
   expect(nomorWhatsApp(null)).toBeNull();
   expect(nomorWhatsApp("")).toBeNull();
   expect(nomorWhatsApp("0812")).toBeNull();
});

test("tautanWhatsApp menyandikan pesan", () => {
   expect(tautanWhatsApp("0812-3456-7890", "Budi")).toBe(
      `https://wa.me/6281234567890?text=${encodeURIComponent("Assalamu'alaikum Budi, kami dari panitia PMB UIN Ar-Raniry.")}`,
   );
   expect(tautanWhatsApp(null, "Budi")).toBeNull();
});

test("tabDariUrl membaca hash, nilai tak dikenal jadi peminat", () => {
   expect(tabDariUrl("#peserta-seleksi")).toBe("peserta-seleksi");
   expect(tabDariUrl("")).toBe("peminat");
   expect(tabDariUrl("#lain")).toBe("peminat");
});

const tahap = (t: Partial<TahapanPeserta>): TahapanPeserta => ({ id_jadwal: "j1", nama: "Tes", bernilai: true, wajib: true, hadir: null, nilai: null, ...t });

test("galatNilai: kosong boleh, di luar 0–100 atau bukan angka ditolak", () => {
   expect(galatNilai("")).toBeNull();
   expect(galatNilai("85.5")).toBeNull();
   expect(galatNilai("0")).toBeNull();
   expect(galatNilai("100")).toBeNull();
   expect(galatNilai("101")).toBe("Nilai harus 0–100.");
   expect(galatNilai("-1")).toBe("Nilai harus 0–100.");
   expect(galatNilai("abc")).toBe("Nilai harus 0–100.");
});

test("perubahanNilai hanya mengirim tahapan yang berubah dan sudah diisi", () => {
   const tahapan = [
      tahap({ id_jadwal: "a" }),
      tahap({ id_jadwal: "b", hadir: true, nilai: 70 }),
      tahap({ id_jadwal: "c", hadir: true, nilai: 60 }),
      tahap({ id_jadwal: "d", bernilai: false }),
   ];
   const isian = {
      a: { hadir: null, nilai: "" },
      b: { hadir: true, nilai: "80" },
      c: isianAwal(tahapan[2]),
      d: { hadir: true, nilai: "" },
   };
   expect(perubahanNilai(tahapan, isian)).toEqual([
      { id_jadwal: "b", hadir: "IYA", nilai: 80 },
      { id_jadwal: "d", hadir: "IYA", nilai: null },
   ]);
});

test("perubahanNilai: tidak hadir mengosongkan nilai", () => {
   const tahapan = [tahap({ id_jadwal: "a", hadir: true, nilai: 70 })];
   expect(perubahanNilai(tahapan, { a: { hadir: false, nilai: "70" } })).toEqual([{ id_jadwal: "a", hadir: "TIDAK", nilai: null }]);
});

test("judulHalaman menulis periode hanya bila tunggal", () => {
   const a = { value: "a", label: "A", periode_akademik: "2026/2027 Ganjil" };
   const b = { value: "b", label: "B", periode_akademik: "2026/2027 Genap" };
   expect(judulHalaman([a, { ...a, value: "c" }], "")).toBe("Calon Peminat Periode 2026/2027 Ganjil");
   expect(judulHalaman([a, b], "")).toBe("Calon Peminat");
   expect(judulHalaman([a, b], "b")).toBe("Calon Peminat Periode 2026/2027 Genap");
   expect(judulHalaman([], "")).toBe("Calon Peminat");
});

test("nomorHalaman paling banyak lima dan tidak keluar batas", () => {
   expect(nomorHalaman(0, 3)).toEqual([0, 1, 2]);
   expect(nomorHalaman(0, 9)).toEqual([0, 1, 2, 3, 4]);
   expect(nomorHalaman(5, 9)).toEqual([3, 4, 5, 6, 7]);
   expect(nomorHalaman(8, 9)).toEqual([4, 5, 6, 7, 8]);
   expect(nomorHalaman(0, 0)).toEqual([]);
});
