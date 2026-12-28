import { describe, expect, test } from "bun:test";
import { queryFilter, queryNilai, queryRingkasan } from "./schema";

const { default: Ajv } = await import("ajv");
const { default: addFormats } = await import("ajv-formats");

// Opsi sama dengan middleware/ajv-compiler.ts: field asing dibuang (removeAdditional), bukan ditolak.
const ajv = new Ajv({ allErrors: true, removeAdditional: true, useDefaults: true, coerceTypes: true });
addFormats(ajv);
const query = ajv.compile(queryNilai);
const ringkasan = ajv.compile(queryRingkasan);
const filter = ajv.compile(queryFilter);

const UUID = "2f0f2c04-3576-4a8c-aefc-db1d5defcfef";
const hal = { limit: 25, page: 0 };

describe("queryNilai", () => {
   test("tanpa filter lolos; filter kosong lolos", () => {
      expect(query({ ...hal })).toBe(true);
      expect(query({ ...hal, id_periode_pendaftaran: "", id_jenis_program: "", id_program_studi: "", search: "" })).toBe(true);
   });
   test("filter terisi lolos", () => expect(query({ ...hal, id_periode_pendaftaran: UUID, id_jenis_program: UUID, id_program_studi: "00000000-0000-0000-0000-000000000012" })).toBe(true));
   test("periode bukan uuid gagal", () => expect(query({ ...hal, id_periode_pendaftaran: "abc" })).toBe(false));
   test("prodi bukan uuid gagal", () => expect(query({ ...hal, id_program_studi: "12" })).toBe(false));
   test("status dibuang", () => {
      const q: Record<string, unknown> = { ...hal, status: "LENGKAP" };
      expect(query(q)).toBe(true);
      expect(q).not.toHaveProperty("status");
   });
   test("ringkasan dan ekspor tanpa paging lolos", () => {
      expect(ringkasan({ id_program_studi: "00000000-0000-0000-0000-000000000003" })).toBe(true);
      expect(filter({ search: "x" })).toBe(true);
   });
});
