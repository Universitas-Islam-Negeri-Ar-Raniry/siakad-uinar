import { expect, test } from "bun:test";
import { tujuanKembali } from "./tujuan-kembali";

test("path internal diterima apa adanya, termasuk query dan hash", () =>
   expect(tujuanKembali("/kelulusan/registrasi-ulang/detail/x#biodata")).toBe("/kelulusan/registrasi-ulang/detail/x#biodata"));

test("kosong, URL luar, protokol-relatif, dan backslash ditolak", () => {
   for (const v of [null, "", "https://jahat.id", "//jahat.id", "/\\jahat.id", "javascript:alert(1)", "kelulusan"]) expect(tujuanKembali(v)).toBeNull();
});
