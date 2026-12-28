import { describe, expect, test } from "bun:test";
import { queryPengisian, queryRingkasan } from "./schema";

const { default: Ajv } = await import("ajv");
const { default: addFormats } = await import("ajv-formats");

// Opsi sama dengan middleware/ajv-compiler.ts: field asing dibuang (removeAdditional), bukan ditolak.
const ajv = new Ajv({ allErrors: true, removeAdditional: true, useDefaults: true, coerceTypes: true });
addFormats(ajv);
const query = ajv.compile(queryPengisian);
const ringkasan = ajv.compile(queryRingkasan);

const UUID = "2f0f2c04-3576-4a8c-aefc-db1d5defcfef";
const hal = { limit: 25, page: 0 };

describe("queryPengisian", () => {
   test("tanpa filter lolos; filter kosong lolos", () => {
      expect(query({ ...hal })).toBe(true);
      expect(query({ ...hal, id_periode_pendaftaran: "", id_jenis_program_periode_pendaftaran: "", id_jenis_seleksi: "", status: "", search: "" })).toBe(true);
   });
   test("status valid lolos, status asing gagal", () => {
      expect(query({ ...hal, id_periode_pendaftaran: UUID, id_jenis_program_periode_pendaftaran: UUID, id_jenis_seleksi: UUID, status: "TERKUNCI" })).toBe(true);
      expect(query({ ...hal, status: "SELESAI" })).toBe(false);
   });
   test("jenis seleksi bukan uuid gagal", () => expect(query({ ...hal, id_jenis_seleksi: "abc" })).toBe(false));
});

test("ringkasan membuang status dan search", () => {
   const q: Record<string, unknown> = { id_jenis_seleksi: UUID, status: "LENGKAP", search: "tpa" };
   expect(ringkasan(q)).toBe(true);
   expect(q).toEqual({ id_jenis_seleksi: UUID });
});
