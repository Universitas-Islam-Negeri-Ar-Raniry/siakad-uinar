import { describe, expect, test } from "bun:test";
import { bodySimpan, bodyTerapkan, queryDaftar, queryRingkasan } from "./schema";

const { default: Ajv } = await import("ajv");
const { default: addFormats } = await import("ajv-formats");

// Opsi sama dengan middleware/ajv-compiler.ts: field asing dibuang (removeAdditional), bukan ditolak.
const ajv = new Ajv({ allErrors: true, removeAdditional: true, useDefaults: true, coerceTypes: true });
addFormats(ajv);
const ringkasan = ajv.compile(queryRingkasan);
const daftar = ajv.compile(queryDaftar);
const simpan = ajv.compile(bodySimpan);
const terapkan = ajv.compile(bodyTerapkan);

const UUID = "2f0f2c04-3576-4a8c-aefc-db1d5defcfef";
const lingkup = { id_periode_pendaftaran: UUID, id_jenis_program: UUID };
const hal = { limit: 25, page: 0 };

describe("queryRingkasan", () => {
   test("periode dan jenis program opsional", () => {
      expect(ringkasan({})).toBe(true);
      expect(ringkasan({ id_periode_pendaftaran: UUID, id_jenis_program: "" })).toBe(true);
      expect(ringkasan({ ...lingkup })).toBe(true);
   });
   test("periode bukan uuid gagal", () => expect(ringkasan({ ...lingkup, id_periode_pendaftaran: "abc" })).toBe(false));
});

describe("queryDaftar", () => {
   test("tanpa lingkup lolos", () => expect(daftar({ ...hal })).toBe(true));
   test("status", () => {
      expect(daftar({ ...hal, ...lingkup, status: "SUDAH" })).toBe(true);
      expect(daftar({ ...hal, ...lingkup, status: "" })).toBe(true);
      expect(daftar({ ...hal, ...lingkup, status: "X" })).toBe(false);
   });
   test("prodi", () => {
      expect(daftar({ ...hal, ...lingkup, id_program_studi: "12" })).toBe(false);
      expect(daftar({ ...hal, ...lingkup, id_program_studi: "" })).toBe(true);
      expect(daftar({ ...hal, ...lingkup, id_program_studi: "00000000-0000-0000-0000-000000000012", search: "x" })).toBe(true);
   });
});

describe("bodySimpan", () => {
   test("null lolos, kosong gagal", () => {
      expect(simpan({ id_program_studi: null })).toBe(true);
      expect(simpan({})).toBe(false);
   });
   test("uuid lolos, angka gagal", () => {
      expect(simpan({ id_program_studi: "00000000-0000-0000-0000-000000000012" })).toBe(true);
      expect(simpan({ id_program_studi: "12" })).toBe(false);
   });
});

describe("bodyTerapkan", () => {
   test("timpa wajib", () => expect(terapkan({ ...lingkup })).toBe(false));
   test("properti lain dibuang", () => {
      const body: Record<string, unknown> = { ...lingkup, timpa: true, x: 1 };
      expect(terapkan(body)).toBe(true);
      expect(body).not.toHaveProperty("x");
   });
   test("lengkap lolos", () => expect(terapkan({ ...lingkup, timpa: false })).toBe(true));
});
