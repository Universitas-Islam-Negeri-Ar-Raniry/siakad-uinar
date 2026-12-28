import { describe, expect, test } from "bun:test";
import { bodyLunas, queryFilter, queryRegistrasi, queryRingkasan } from "./schema";

const { default: Ajv } = await import("ajv");
const { default: addFormats } = await import("ajv-formats");

// Opsi sama dengan middleware/ajv-compiler.ts: field asing dibuang (removeAdditional), bukan ditolak.
const ajv = new Ajv({ allErrors: true, removeAdditional: true, useDefaults: true, coerceTypes: true });
addFormats(ajv);
const query = ajv.compile(queryRegistrasi);
const ringkasan = ajv.compile(queryRingkasan);
const filter = ajv.compile(queryFilter);
const lunas = ajv.compile(bodyLunas);

const UUID = "2f0f2c04-3576-4a8c-aefc-db1d5defcfef";
const uuidKe = (i: number) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
const hal = { limit: 25, page: 0 };

describe("queryRegistrasi", () => {
   test("tanpa filter lolos; filter kosong lolos", () => {
      expect(query({ ...hal })).toBe(true);
      expect(query({ ...hal, id_periode_pendaftaran: "", id_jenis_program: "", id_program_studi: "", status: "", search: "" })).toBe(true);
   });
   test("filter terisi lolos", () => expect(query({ ...hal, id_periode_pendaftaran: UUID, id_jenis_program: UUID, id_program_studi: "00000000-0000-0000-0000-000000000012", status: "LUNAS" })).toBe(true));
   test("status asing gagal", () => expect(query({ ...hal, status: "LULUS" })).toBe(false));
   test("periode bukan uuid gagal", () => expect(query({ ...hal, id_periode_pendaftaran: "abc" })).toBe(false));
   test("prodi bukan uuid gagal", () => expect(query({ ...hal, id_program_studi: "12" })).toBe(false));
   test("ringkasan dan ekspor tanpa paging lolos", () => {
      expect(ringkasan({ id_program_studi: "00000000-0000-0000-0000-000000000003" })).toBe(true);
      expect(filter({ status: "BELUM", search: "x" })).toBe(true);
      expect(filter({ status: "X" })).toBe(false);
   });
});

describe("bodyLunas", () => {
   test("body sah lolos; properti asing dibuang", () => {
      const body: Record<string, unknown> = { id_pendaftar: [UUID], catatan_pembayaran: "TRF-1", lain: 1 };
      expect(lunas(body)).toBe(true);
      expect(body).not.toHaveProperty("lain");
   });
   test("tanpa catatan gagal", () => expect(lunas({ id_pendaftar: [UUID] })).toBe(false));
   test("catatan kosong gagal", () => expect(lunas({ id_pendaftar: [UUID], catatan_pembayaran: "" })).toBe(false));
   test("daftar kosong gagal", () => expect(lunas({ id_pendaftar: [], catatan_pembayaran: "x" })).toBe(false));
   test("501 id gagal", () => expect(lunas({ id_pendaftar: Array.from({ length: 501 }, (_, i) => uuidKe(i)), catatan_pembayaran: "x" })).toBe(false));
   test("id ganda gagal", () => expect(lunas({ id_pendaftar: [UUID, UUID], catatan_pembayaran: "x" })).toBe(false));
   test("id bukan uuid gagal", () => expect(lunas({ id_pendaftar: ["abc"], catatan_pembayaran: "x" })).toBe(false));
});
