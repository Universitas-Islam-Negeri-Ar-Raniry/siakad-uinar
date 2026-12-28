import { describe, expect, test } from "bun:test";
import { queryFilter, queryRingkasan, querySyarat } from "./schema";

const { default: Ajv } = await import("ajv");
const { default: addFormats } = await import("ajv-formats");

// Opsi sama dengan middleware/ajv-compiler.ts: field asing dibuang (removeAdditional), bukan ditolak.
const ajv = new Ajv({ allErrors: true, removeAdditional: true, useDefaults: true, coerceTypes: true });
addFormats(ajv);
const query = ajv.compile(querySyarat);
const ringkasan = ajv.compile(queryRingkasan);
const filter = ajv.compile(queryFilter);

const UUID = "2f0f2c04-3576-4a8c-aefc-db1d5defcfef";
const hal = { limit: 25, page: 0 };

describe("querySyarat", () => {
   test("tanpa filter lolos; filter kosong lolos", () => {
      expect(query({ ...hal })).toBe(true);
      expect(query({ ...hal, id_periode_pendaftaran: "", id_jenis_program: "", status: "", search: "" })).toBe(true);
   });
   test("status valid lolos, status asing gagal", () => {
      expect(query({ ...hal, id_periode_pendaftaran: UUID, id_jenis_program: UUID, status: "PERLU_VERIFIKASI" })).toBe(true);
      expect(query({ ...hal, status: "LULUS" })).toBe(false);
   });
   test("periode bukan uuid gagal", () => expect(query({ ...hal, id_periode_pendaftaran: "abc" })).toBe(false));
   test("prodi dibuang", () => {
      const q: Record<string, unknown> = { ...hal, id_program_studi: "12" };
      expect(query(q)).toBe(true);
      expect(q).not.toHaveProperty("id_program_studi");
   });
});

test("ringkasan membuang status dan search", () => {
   const q: Record<string, unknown> = { id_periode_pendaftaran: UUID, status: "TERVERIFIKASI", search: "ani" };
   expect(ringkasan(q)).toBe(true);
   expect(q).toEqual({ id_periode_pendaftaran: UUID });
});

test("ekspor menerima status dan search tanpa paging", () => expect(filter({ status: "TERVERIFIKASI", search: "ani" })).toBe(true));
