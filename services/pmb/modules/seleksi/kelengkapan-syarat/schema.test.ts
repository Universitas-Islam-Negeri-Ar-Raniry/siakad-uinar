import { describe, expect, test } from "bun:test";
import { bodyDihubungi, paramsPendaftar, queryFilter, queryKelengkapan, queryRingkasan } from "./schema";

const { default: Ajv } = await import("ajv");
const { default: addFormats } = await import("ajv-formats");

// Opsi sama dengan middleware/ajv-compiler.ts: field asing dibuang (removeAdditional), bukan ditolak.
const ajv = new Ajv({ allErrors: true, removeAdditional: true, useDefaults: true, coerceTypes: true });
addFormats(ajv);
const query = ajv.compile(queryKelengkapan);
const ringkasan = ajv.compile(queryRingkasan);
const filter = ajv.compile(queryFilter);
const body = ajv.compile(bodyDihubungi);
const params = ajv.compile(paramsPendaftar);

const UUID = "2f0f2c04-3576-4a8c-aefc-db1d5defcfef";
const hal = { limit: 25, page: 0 };
const kosong = { id_periode_pendaftaran: "", id_jenis_program: "", status: "", kurang: "", sudah_dihubungi: "", search: "" };

describe("queryKelengkapan", () => {
   test("filter kosong lolos", () => expect(query({ ...hal, ...kosong })).toBe(true));
   test("filter valid lolos", () =>
      expect(query({ ...hal, id_periode_pendaftaran: UUID, id_jenis_program: UUID, status: "BELUM_LENGKAP", kurang: "foto", sudah_dihubungi: "TIDAK" })).toBe(true));
   test("kurang asing ditolak", () => expect(query({ ...hal, kurang: "foto;DROP" })).toBe(false));
   test("status asing ditolak", () => expect(query({ ...hal, status: "LAIN" })).toBe(false));
   test("dihubungi asing ditolak", () => expect(query({ ...hal, sudah_dihubungi: "YA" })).toBe(false));
   test("search lebih dari 100 karakter ditolak", () => expect(query({ ...hal, search: "a".repeat(101) })).toBe(false));
});

describe("queryFilter dan queryRingkasan", () => {
   test("ekspor menerima filter tanpa paging", () => expect(filter({ ...kosong })).toBe(true));
   test("ringkasan membuang status", () => {
      const q: Record<string, unknown> = { id_periode_pendaftaran: UUID, status: "BELUM_LENGKAP" };
      expect(ringkasan(q)).toBe(true);
      expect(q).not.toHaveProperty("status");
   });
});

describe("dihubungi", () => {
   test("body tanpa sudah_dihubungi ditolak", () => expect(body({})).toBe(false));
   test("body valid lolos", () => expect(body({ sudah_dihubungi: "IYA" })).toBe(true));
   test("id bukan uuid ditolak", () => expect(params({ id_pendaftar: "abc" })).toBe(false));
});
