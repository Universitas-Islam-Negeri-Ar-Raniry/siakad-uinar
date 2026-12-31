import { expect, test } from "bun:test";
import { hitungRingkasan, pilihNilaiTerbaik, type MatakuliahTranskrip } from "./aturan";

const mk = (kode: string, nilai_huruf: string | null, nilai_indeks: number | null, sks = 2): MatakuliahTranskrip => ({
   kode,
   nama: kode,
   semester: 1,
   sks,
   nilai_huruf,
   nilai_indeks,
   nilai_bobot: nilai_indeks === null ? null : nilai_indeks * sks,
   lulus: (nilai_indeks ?? 0) > 0,
   keterangan: "KRS",
});

const huruf = (daftar: MatakuliahTranskrip[]) => pilihNilaiTerbaik(daftar).map((item) => item.nilai_huruf);

test("mata kuliah yang diulang memakai nilai terbaik, apa pun urutannya", () => {
   expect(huruf([mk("A1", "C", 2), mk("A1", "A", 4)])).toEqual(["A"]);
   expect(huruf([mk("A1", "A", 4), mk("a1 ", "C", 2)])).toEqual(["A"]);
});

test("pengulangan yang belum dinilai tidak menggantikan nilai lama", () => {
   expect(huruf([mk("A1", "E", 0), mk("A1", null, null)])).toEqual(["E"]);
   expect(huruf([mk("A1", "", 0), mk("A1", "E", 0)])).toEqual(["E"]);
});

test("mata kuliah yang belum dinilai tetap tampil tetapi tidak menurunkan IPK", () => {
   const daftar = [mk("A1", "A", 4), mk("B1", null, null), mk("C1", "", 0), mk("D1", "-", 0)];

   expect(pilihNilaiTerbaik(daftar)).toHaveLength(4);
   expect(hitungRingkasan(daftar)).toEqual({ total_sks: 2, sks_lulus: 2, total_bobot: 8, ipk: 4 });
});

test("nilai E menurunkan IPK dan tidak menambah SKS lulus", () => {
   expect(hitungRingkasan([mk("A1", "A", 4, 3), mk("B1", "E", 0, 3)])).toEqual({ total_sks: 6, sks_lulus: 3, total_bobot: 12, ipk: 2 });
});

test("transkrip tanpa nilai menghasilkan nol", () => {
   expect(hitungRingkasan([mk("A1", null, null)])).toEqual({ total_sks: 0, sks_lulus: 0, total_bobot: 0, ipk: 0 });
});
