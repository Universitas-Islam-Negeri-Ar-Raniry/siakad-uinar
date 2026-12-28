import { describe, expect, test } from "bun:test";
import { cakupanLengkap, defaultParams, opsiPeriode, opsiProdiPeriode, opsiTahunKurikulum, pesanHasilGenerate, type FormOptions } from "./utils";

const PRODI_1 = "00000000-0000-0000-0000-000000000001";
const PRODI_2 = "00000000-0000-0000-0000-000000000002";

const opsi: FormOptions = {
   periode_pendaftaran: [
      {
         id: "p1",
         id_periode: 20261,
         tanggal_mulai: "2026-01-01",
         periode: { nama: "2026/2027 Ganjil" },
         gelombang: { nama: "Gelombang 1" },
         jalur_pendaftaran: { nama: "SNBP" },
         id_program_studi: [PRODI_2],
      },
   ],
   program_studi: [
      { id: PRODI_1, nama: "Hukum", jenjang: "S1", tahun_kurikulum: [] },
      {
         id: PRODI_2,
         nama: "Informatika",
         jenjang: "S1",
         tahun_kurikulum: [
            { id: 9, tahun: 2025, keterangan: "Kurikulum OBE" },
            { id: 4, tahun: 2020, keterangan: "KKNI" },
         ],
      },
   ],
};

test("cakupanLengkap butuh periode dan prodi", () => {
   expect(cakupanLengkap(defaultParams)).toBe(false);
   expect(cakupanLengkap({ ...defaultParams, id_periode_pendaftaran: "p1" })).toBe(false);
   expect(cakupanLengkap({ ...defaultParams, id_program_studi: PRODI_2 })).toBe(false);
   expect(cakupanLengkap({ ...defaultParams, id_periode_pendaftaran: "p1", id_program_studi: PRODI_2 })).toBe(true);
});

test("opsiPeriode memakai label periode · gelombang · jalur", () =>
   expect(opsiPeriode(opsi)).toEqual([{ value: "p1", label: "2026/2027 Ganjil · Gelombang 1 · SNBP" }]));

describe("opsiProdiPeriode", () => {
   test("hanya prodi milik periode", () => expect(opsiProdiPeriode(opsi, "p1")).toEqual([{ value: PRODI_2, label: "S1 Informatika" }]));
   test("periode tak dikenal → kosong", () => expect(opsiProdiPeriode(opsi, "zz")).toEqual([]));
   test("tanpa periode → semua prodi", () =>
      expect(opsiProdiPeriode(opsi, "")).toEqual([
         { value: PRODI_1, label: "S1 Hukum" },
         { value: PRODI_2, label: "S1 Informatika" },
      ]));
});

describe("opsiTahunKurikulum", () => {
   test("prodi tanpa kurikulum → kosong", () => expect(opsiTahunKurikulum(opsi, PRODI_1)).toEqual([]));
   test("urutan mengikuti data", () =>
      expect(opsiTahunKurikulum(opsi, PRODI_2)).toEqual([
         { value: "9", label: "2025 - Kurikulum OBE" },
         { value: "4", label: "2020 - KKNI" },
      ]));
});

describe("pesanHasilGenerate", () => {
   const dibuat = [
      { kode: "A", nim: "1", biodata: "BARU" as const },
      { kode: "B", nim: "2", biodata: "LAMA" as const },
   ];
   test("tanpa gagal", () => expect(pesanHasilGenerate({ dibuat, sudah: 1, gagal: [] })).toBe("2 mahasiswa dibuat, 1 sudah ada sebelumnya."));
   test("dengan gagal", () =>
      expect(pesanHasilGenerate({ dibuat, sudah: 1, gagal: [{ kode: "C", pesan: "x" }] })).toBe("2 mahasiswa dibuat, 1 sudah ada sebelumnya. 1 gagal."));
});
