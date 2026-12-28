import { describe, expect, test } from "bun:test";
import { bodyBatalkan, paramsPendaftar, queryPembatalan } from "./schema";

const { default: Ajv } = await import("ajv");
const { default: addFormats } = await import("ajv-formats");

// Opsi sama dengan middleware/ajv-compiler.ts.
const ajv = new Ajv({ allErrors: true, removeAdditional: true, useDefaults: true, coerceTypes: true });
addFormats(ajv);
const query = ajv.compile(queryPembatalan);
const body = ajv.compile(bodyBatalkan);
const params = ajv.compile(paramsPendaftar);

const hal = { limit: 25, page: 0 };

describe("queryPembatalan", () => {
   test("paging saja lolos", () => expect(query({ ...hal })).toBe(true));
   test("status kosong lolos", () => expect(query({ ...hal, status: "" })).toBe(true));
   test("status asing gagal", () => expect(query({ ...hal, status: "BATAL" })).toBe(false));
   test("filter terisi lolos", () =>
      expect(
         query({
            ...hal,
            id_periode_pendaftaran: "2f0f2c04-3576-4a8c-aefc-db1d5defcfef",
            id_program_studi: "00000000-0000-0000-0000-000000000012",
            status: "DIBATALKAN",
            search: "x",
         }),
      ).toBe(true));
   test("prodi bukan uuid gagal", () => expect(query({ ...hal, id_program_studi: "12" })).toBe(false));
});

describe("bodyBatalkan", () => {
   test("sah lolos", () => expect(body({ alasan: "Mengundurkan diri", konfirmasi_nim: "260101001" })).toBe(true));
   test("tanpa alasan gagal", () => expect(body({ konfirmasi_nim: "260101001" })).toBe(false));
   test("alasan kosong gagal", () => expect(body({ alasan: "", konfirmasi_nim: "260101001" })).toBe(false));
   test("alasan 501 karakter gagal", () => expect(body({ alasan: "a".repeat(501), konfirmasi_nim: "260101001" })).toBe(false));
   test("tanpa konfirmasi gagal", () => expect(body({ alasan: "x" })).toBe(false));
});

test("params bukan uuid gagal", () => {
   expect(params({ id_pendaftar: "abc" })).toBe(false);
   expect(params({ id_pendaftar: "2f0f2c04-3576-4a8c-aefc-db1d5defcfef" })).toBe(true);
});
