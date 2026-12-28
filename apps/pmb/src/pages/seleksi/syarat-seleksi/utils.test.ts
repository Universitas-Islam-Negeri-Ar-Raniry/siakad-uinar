import { describe, expect, test } from "bun:test";
import { defaultParams, paramsRingkasan, STATUS_KARTU, teksBerkas } from "./utils";

test("paramsRingkasan tanpa status dan search", () =>
   expect(paramsRingkasan({ ...defaultParams, status: "TERVERIFIKASI", search: "x", id_jenis_program: "j" })).toEqual({ id_periode_pendaftaran: "", id_jenis_program: "j" }));

describe("teksBerkas", () => {
   const j = { syarat: 4, wajib: 3, valid: 2, menunggu: 1, tidak_valid: 0, belum_diunggah: 1 };
   test("valid dari jumlah syarat", () => expect(teksBerkas(j)).toBe("2/4 valid"));
   test("periode tanpa syarat", () => expect(teksBerkas({ ...j, syarat: 0, valid: 0 })).toBe("Tanpa syarat"));
});

test("kartu ringkasan urut dan memakai label pendaftar", () =>
   expect(STATUS_KARTU.map((k) => k.label)).toEqual(["Pendaftar", "Perlu verifikasi", "Menunggu perbaikan", "Terverifikasi", "Belum finalisasi"]));
