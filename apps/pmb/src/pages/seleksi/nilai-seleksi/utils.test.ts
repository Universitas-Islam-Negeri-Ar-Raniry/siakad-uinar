import { describe, expect, test } from "bun:test";
import { defaultParams, LABEL_STATUS_NILAI, paramsRingkasan, teksNilai, type RincianTahapan } from "./utils";

const t = (x: Partial<RincianTahapan>): RincianTahapan => ({ nama: "A", bernilai: true, persentase: 60, wajib: false, hadir: true, nilai: null, ...x });

test("paramsRingkasan tanpa search", () => {
   expect(paramsRingkasan({ ...defaultParams, search: "x", id_jenis_program: "j" })).toEqual({ id_periode_pendaftaran: "", id_jenis_program: "j", id_program_studi: "" });
});

describe("teksNilai", () => {
   test("tidak hadir", () => expect(teksNilai(t({ hadir: false }))).toBe("Tidak hadir"));
   test("tahapan kehadiran saja", () => expect(teksNilai(t({ bernilai: false, hadir: null }))).toBe("Hadir"));
   test("nilai kosong", () => expect(teksNilai(t({ nilai: null }))).toBe("—"));
   test("dua desimal koma", () => expect(teksNilai(t({ nilai: 84.2 }))).toBe("84,20"));
});

test("label status", () => expect(LABEL_STATUS_NILAI.TIDAK_HADIR).toBe("Tidak hadir tahapan wajib"));
