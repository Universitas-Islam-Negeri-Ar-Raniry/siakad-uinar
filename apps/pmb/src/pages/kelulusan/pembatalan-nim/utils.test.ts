import { describe, expect, test } from "bun:test";
import { bisaDibatalkan, ringkasDampak, type PembatalanNimRow } from "./utils";

const baris = (status: PembatalanNimRow["status"]): PembatalanNimRow => ({
   id: "p1",
   kode_pendaftar: "K1",
   nama_mahasiswa: "A",
   nik: "1",
   aktif: status === "AKTIF",
   periode_pendaftaran: { periode: null, gelombang: null, jalur_pendaftaran: null },
   prodi: null,
   jenis_program: null,
   nim: "260701001",
   lunas_pada: "2026-12-16T00:00:00.000Z",
   sudah_mahasiswa: false,
   pembatalan: null,
   status,
});

describe("bisaDibatalkan", () => {
   test("NIM aktif", () => expect(bisaDibatalkan(baris("AKTIF"))).toBe(true));
   test("NIM sudah dibatalkan", () => expect(bisaDibatalkan(baris("DIBATALKAN"))).toBe(false));
});

describe("ringkasDampak", () => {
   const dasar = ["NIM 1 ditandai batal dan tidak akan dipakai lagi.", "Pendaftar dinonaktifkan."];

   test("belum menjadi mahasiswa", () =>
      expect(ringkasDampak({ nim: "1", sudah_mahasiswa: false, data_akademik: [], biodata: null })).toEqual(dasar));

   test("sudah mahasiswa, biodata dihapus", () =>
      expect(ringkasDampak({ nim: "1", sudah_mahasiswa: true, data_akademik: [], biodata: "HAPUS" })).toEqual([
         ...dasar,
         "Data riwayat pendidikan di SIAKAD dihapus.",
         "Biodata mahasiswa beserta data orang tua dihapus.",
      ]));

   test("sudah mahasiswa, biodata dipertahankan", () =>
      expect(ringkasDampak({ nim: "1", sudah_mahasiswa: true, data_akademik: [], biodata: "PERTAHANKAN" })).toEqual([
         ...dasar,
         "Data riwayat pendidikan di SIAKAD dihapus.",
         "Biodata mahasiswa dipertahankan karena dipakai riwayat lain.",
      ]));
});
