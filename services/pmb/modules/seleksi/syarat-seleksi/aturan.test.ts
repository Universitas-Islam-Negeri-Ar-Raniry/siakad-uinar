import { describe, expect, test } from "bun:test";
import { filterDariQuery, hitungBerkas, LABEL_STATUS_SYARAT, lingkupSyarat, POLA_CACHE_SYARAT_SELEKSI, ringkasSyarat } from "./aturan";

const sql = (f: Parameters<typeof lingkupSyarat>[0]) => {
   const k = lingkupSyarat(f);
   return { teks: k.map((x) => x.sql).join(" AND "), nilai: k.flatMap((x) => x.values) };
};

describe("filterDariQuery", () => {
   test("string kosong dibuang", () => expect(filterDariQuery({ id_periode_pendaftaran: "", id_jenis_program: "", status: "", search: "  " })).toEqual({}));
   test("search di-trim, status valid dipakai", () =>
      expect(filterDariQuery({ search: " ani ", status: "TERVERIFIKASI" })).toEqual({ search: "ani", status: "TERVERIFIKASI" }));
   test("status asing dibuang", () => expect(filterDariQuery({ status: "LULUS" })).toEqual({}));
});

describe("lingkupSyarat", () => {
   test("tanpa filter: hanya aktif, tanpa syarat final", () => {
      const { teks, nilai } = sql({});
      expect(teks).toContain("p.aktif = 'IYA'");
      expect(teks).not.toContain("finalisasi_data");
      expect(nilai).toEqual([]);
   });
   test("periode dan jenis program", () => expect(sql({ id_periode_pendaftaran: "p", id_jenis_program: "j" }).nilai).toEqual(["p", "j"]));
   test("search meng-escape wildcard", () => expect(sql({ search: "50%_a" }).nilai).toEqual(["%50\\%\\_a%", "%50\\%\\_a%", "%50\\%\\_a%"]));
});

describe("hitungBerkas", () => {
   const S = [
      { id: "a", wajib: "IYA" as const },
      { id: "b", wajib: "IYA" as const },
      { id: "c", wajib: "TIDAK" as const },
   ];
   test("wajib belum diunggah dihitung, tidak wajib tidak", () =>
      expect(hitungBerkas(S, [{ id_syarat_pendaftaran: "a", status_verifikasi: "VALID" }])).toEqual({
         syarat: 3,
         wajib: 2,
         valid: 1,
         menunggu: 0,
         tidak_valid: 0,
         belum_diunggah: 1,
      }));
   test("semua status", () =>
      expect(
         hitungBerkas(S, [
            { id_syarat_pendaftaran: "a", status_verifikasi: "MENUNGGU" },
            { id_syarat_pendaftaran: "b", status_verifikasi: "TIDAK_VALID" },
            { id_syarat_pendaftaran: "c", status_verifikasi: "VALID" },
         ]),
      ).toEqual({ syarat: 3, wajib: 2, valid: 1, menunggu: 1, tidak_valid: 1, belum_diunggah: 0 }));
   test("berkas syarat di luar daftar diabaikan", () => expect(hitungBerkas([], [{ id_syarat_pendaftaran: "x", status_verifikasi: "VALID" }]).valid).toBe(0));
});

test("ringkasSyarat menjumlah dan mengisi nol", () =>
   expect(
      ringkasSyarat([
         { status: "TERVERIFIKASI", jumlah: 4 },
         { status: "PERLU_VERIFIKASI", jumlah: 2 },
      ]),
   ).toEqual({ pendaftar: 6, belum_finalisasi: 0, perlu_verifikasi: 2, menunggu_perbaikan: 0, terverifikasi: 4 }));

test("label dan pola cache", () => {
   expect(LABEL_STATUS_SYARAT.MENUNGGU_PERBAIKAN).toBe("Menunggu perbaikan");
   expect(POLA_CACHE_SYARAT_SELEKSI).toBe("GET:/seleksi/syarat-seleksi*");
});
