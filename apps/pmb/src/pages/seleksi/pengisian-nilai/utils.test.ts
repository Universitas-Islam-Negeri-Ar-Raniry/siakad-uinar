import { describe, expect, test } from "bun:test";
import { defaultParams, isiNilaiPath, paramsRingkasan, STATUS_KARTU, teksProgres, type Progres } from "./utils";

const p = (x: Partial<Progres>): Progres => ({ peserta: 40, dinilai: 30, tidak_hadir: 2, belum_diisi: 8, persen: 80, status: "BELUM_LENGKAP", ...x });

test("paramsRingkasan tanpa status dan search", () =>
   expect(paramsRingkasan({ ...defaultParams, status: "LENGKAP", search: "x", id_jenis_seleksi: "j" })).toEqual({
      id_periode_pendaftaran: "",
      id_jenis_program_periode_pendaftaran: "",
      id_jenis_seleksi: "j",
   }));

describe("teksProgres", () => {
   test("terisi termasuk tidak hadir", () => expect(teksProgres(p({}))).toBe("32/40 terisi"));
   test("tanpa peserta", () => expect(teksProgres(p({ peserta: 0, dinilai: 0, tidak_hadir: 0, belum_diisi: 0 }))).toBe("Belum ada peserta"));
});

test("kartu urut", () => expect(STATUS_KARTU.map((k) => k.label)).toEqual(["Jadwal", "Belum lengkap", "Lengkap", "Terkunci", "Tanpa peserta"]));
test("path isi nilai", () => expect(isiNilaiPath("abc")).toBe("/seleksi/pengisian-nilai/abc"));
