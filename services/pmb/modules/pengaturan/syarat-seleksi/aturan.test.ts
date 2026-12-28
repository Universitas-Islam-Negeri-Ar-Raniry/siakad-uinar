import { describe, expect, test } from "bun:test";
import { bangunWhereSyaratSeleksi, pesanTolakHapusSyarat, URUTAN_SYARAT_SELEKSI } from "./aturan";

describe("bangunWhereSyaratSeleksi", () => {
   test("filter kosong → where kosong", () => expect(bangunWhereSyaratSeleksi({})).toEqual({}));
   test("string kosong diabaikan", () =>
      expect(bangunWhereSyaratSeleksi({ search: "  ", id_periode_pendaftaran: "", id_jenis_syarat_seleksi: "" })).toEqual({}));
   test("periode, jenis, wajib dipasang apa adanya", () =>
      expect(bangunWhereSyaratSeleksi({ id_periode_pendaftaran: "p", id_jenis_syarat_seleksi: "j", wajib: "IYA" })).toEqual({
         id_periode_pendaftaran: "p",
         id_jenis_syarat_seleksi: "j",
         wajib: "IYA",
      }));
   test("search mencari kode/nama syarat dan nama jenis, case-insensitive, di-trim", () =>
      expect(bangunWhereSyaratSeleksi({ search: " ijazah " }).OR).toEqual([
         { syarat_seleksi: { kode: { contains: "ijazah", mode: "insensitive" } } },
         { syarat_seleksi: { nama: { contains: "ijazah", mode: "insensitive" } } },
         { jenis_syarat_seleksi: { nama: { contains: "ijazah", mode: "insensitive" } } },
      ]));
});

test("urutan menjaga satu periode tetap berurutan", () =>
   expect(URUTAN_SYARAT_SELEKSI).toEqual([
      { periode_pendaftaran: { tanggal_mulai: "desc" } },
      { id_periode_pendaftaran: "asc" },
      { jenis_syarat_seleksi: { nama: "asc" } },
      { syarat_seleksi: { nama: "asc" } },
      { id: "asc" },
   ]));

describe("pesanTolakHapusSyarat", () => {
   test("tanpa berkas boleh", () => expect(pesanTolakHapusSyarat(0)).toBeNull());
   test("ada berkas ditolak", () =>
      expect(pesanTolakHapusSyarat(3)).toBe(
         "Syarat ini sudah dipakai 3 berkas pendaftar sehingga tidak dapat dihapus. Ubah menjadi tidak wajib bila tidak lagi diperlukan.",
      ));
});

describe("schema", async () => {
   const { default: Ajv } = await import("ajv");
   const { default: addFormats } = await import("ajv-formats");
   const { payloadWajibSyaratSeleksi, querySyaratSeleksi } = await import("./schema");
   // Opsi sama dengan middleware/ajv-compiler.ts: field asing dibuang (removeAdditional), bukan ditolak.
   const ajv = new Ajv({ allErrors: true, removeAdditional: true, useDefaults: true, coerceTypes: true });
   addFormats(ajv);
   const payload = ajv.compile(payloadWajibSyaratSeleksi);
   const query = ajv.compile(querySyaratSeleksi);

   test("payload hanya membawa wajib; field asing dibuang", () => {
      expect(payload({ wajib: "IYA" })).toBe(true);
      const body: Record<string, string> = { wajib: "TIDAK", id_syarat_seleksi: "x" };
      expect(payload(body)).toBe(true);
      expect(body).toEqual({ wajib: "TIDAK" });
      expect(payload({})).toBe(false);
      expect(payload({ wajib: "MUNGKIN" })).toBe(false);
   });
   test("query menerima filter kosong, menolak wajib asing", () => {
      expect(query({ page: 0, limit: 25, id_periode_pendaftaran: "", id_jenis_syarat_seleksi: "", wajib: "" })).toBe(true);
      expect(query({ page: 0, limit: 25, wajib: "MUNGKIN" })).toBe(false);
   });
});
