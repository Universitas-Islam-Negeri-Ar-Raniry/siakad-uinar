import { describe, expect, test } from "bun:test";
import { defaultParams, halamanTerkunci, saranBisaDiterapkan, LABEL_STATUS_REKOMENDASI, nilaiRekomendasi, nilaiTampil, perluMuatUlang, opsiRekomendasi, paramsRingkasan, siapMuat, sisaKuota, type BarisRekomendasi } from "./utils";

const PRODI_10 = "00000000-0000-0000-0000-000000000010";
const PRODI_20 = "00000000-0000-0000-0000-000000000020";
const PRODI_1 = "00000000-0000-0000-0000-000000000001";

const baris: BarisRekomendasi = {
   id_pendaftar: "p",
   kode: "K",
   nama: "N",
   nilai_akhir: null,
   peringkat: null,
   alasan: null,
   pilihan: [
      { pilihan_ke: 1, id_program_studi: PRODI_10, nama: "Hukum Keluarga", kuota: 3 },
      { pilihan_ke: 2, id_program_studi: PRODI_20, nama: "Psikologi", kuota: null },
   ],
   saran: null,
   rekomendasi: null,
   diterima: null,
   id_jenis_program_periode_pendaftaran: "j",
   id_periode_pendaftaran: "per",
   jenis_program: "IPA",
   terkunci: false,
};

describe("siapMuat", () => {
   test("perlu periode dan jenis program", () => {
      expect(siapMuat(defaultParams)).toBe(false);
      expect(siapMuat({ ...defaultParams, id_periode_pendaftaran: "a" })).toBe(false);
      expect(siapMuat({ ...defaultParams, id_periode_pendaftaran: "a", id_jenis_program: "b" })).toBe(true);
   });
});

test("paramsRingkasan hanya lingkup", () =>
   expect(paramsRingkasan({ id_periode_pendaftaran: "a", id_jenis_program: "b", id_program_studi: "1", status: "SUDAH", search: "x" })).toEqual({
      id_periode_pendaftaran: "a",
      id_jenis_program: "b",
   }));

test("opsiRekomendasi", () => {
   const opsi = opsiRekomendasi(baris);
   expect(opsi).toHaveLength(3);
   expect(opsi[0]).toEqual({ value: PRODI_10, label: "1. Hukum Keluarga (kuota 3)" });
   expect(opsi[1]).toEqual({ value: PRODI_20, label: "2. Psikologi (kuota belum diisi)" });
   expect(opsi[2]).toEqual({ value: "__tanpa__", label: "Tanpa rekomendasi" });
});

test("nilaiRekomendasi", () => {
   expect(nilaiRekomendasi("__tanpa__")).toBeNull();
   expect(nilaiRekomendasi(PRODI_1)).toBe(PRODI_1);
});

test("sisaKuota", () => {
   expect(sisaKuota({ id_program_studi: PRODI_1, nama: "A", kuota: 3, direkomendasikan: 5 })).toBe(-2);
   expect(sisaKuota({ id_program_studi: PRODI_1, nama: "A", kuota: null, direkomendasikan: 5 })).toBeNull();
});

test("label BEDA_SARAN", () => expect(LABEL_STATUS_REKOMENDASI.BEDA_SARAN).toBe("Berbeda dari saran sistem"));

describe("perluMuatUlang", () => {
   test("halaman ini dan tab Kelulusan periode", () => {
      expect(perluMuatUlang("/kelulusan/rekomendasi-prodi/ringkasan")).toBe(true);
      expect(perluMuatUlang("/pengaturan/periode-pendaftaran/kelulusan/abc")).toBe(true);
      expect(perluMuatUlang("/kelulusan/registrasi-ulang")).toBe(false);
   });
});

describe("nilaiTampil", () => {
   test("nilai yang sedang disimpan didahulukan", () => {
      expect(nilaiTampil({ ...baris, rekomendasi: PRODI_10 }, undefined)).toBe(PRODI_10);
      expect(nilaiTampil({ ...baris, rekomendasi: PRODI_10 }, PRODI_20)).toBe(PRODI_20);
      expect(nilaiTampil({ ...baris, rekomendasi: PRODI_10 }, null)).toBe("__tanpa__");
      expect(nilaiTampil(baris, undefined)).toBe("__tanpa__");
   });
});

test("halamanTerkunci", () => {
   expect(halamanTerkunci(undefined)).toBe(true);
   expect(halamanTerkunci({ alasan_kunci: null })).toBe(false);
   expect(halamanTerkunci({ alasan_kunci: "Periode khusus klaim tidak memakai seleksi." })).toBe(true);
});

describe("saranBisaDiterapkan", () => {
   const lingkup = { alasan_kunci: null, kuota_kosong: [], tanpa_tahapan: false };
   test("butuh satu jenis program terpilih", () => {
      expect(saranBisaDiterapkan(null)).toBe(false);
      expect(saranBisaDiterapkan(undefined)).toBe(false);
      expect(saranBisaDiterapkan(lingkup)).toBe(true);
   });
   test("terkunci, kuota kosong, atau tanpa tahapan", () => {
      expect(saranBisaDiterapkan({ ...lingkup, alasan_kunci: "x" })).toBe(false);
      expect(saranBisaDiterapkan({ ...lingkup, kuota_kosong: ["A"] })).toBe(false);
      expect(saranBisaDiterapkan({ ...lingkup, tanpa_tahapan: true })).toBe(false);
   });
});
