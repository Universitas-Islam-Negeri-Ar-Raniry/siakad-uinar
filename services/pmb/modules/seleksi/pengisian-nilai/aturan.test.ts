import { describe, expect, test } from "bun:test";
import { POLA_CACHE_KELULUSAN } from "../../kelulusan/aturan";
import {
   filterDariQuery,
   hitungProgres,
   LABEL_STATUS_PENGISIAN,
   POLA_CACHE_PENGISIAN,
   ringkasPengisian,
   saringDanPotong,
   type HitunganJadwal,
   type Progres,
} from "./aturan";

const h = (x: Partial<HitunganJadwal>): HitunganJadwal => ({ bernilai: true, terkunci: false, peserta: 10, tidak_hadir: 0, nilai_terisi: 0, ...x });

describe("hitungProgres", () => {
   test("bernilai: belum diisi = peserta − dinilai − tidak hadir", () =>
      expect(hitungProgres(h({ tidak_hadir: 2, nilai_terisi: 5 }))).toEqual({ peserta: 10, dinilai: 5, tidak_hadir: 2, belum_diisi: 3, persen: 70, status: "BELUM_LENGKAP" }));
   test("bernilai lengkap", () => expect(hitungProgres(h({ tidak_hadir: 1, nilai_terisi: 9 })).status).toBe("LENGKAP"));
   test("kehadiran saja: tanpa baris dianggap hadir → lengkap", () =>
      expect(hitungProgres(h({ bernilai: false, tidak_hadir: 3, nilai_terisi: 0 }))).toEqual({ peserta: 10, dinilai: 7, tidak_hadir: 3, belum_diisi: 0, persen: 100, status: "LENGKAP" }));
   test("tanpa peserta", () => expect(hitungProgres(h({ peserta: 0 }))).toMatchObject({ persen: 0, status: "TANPA_PESERTA" }));
   test("terkunci menang atas status lain", () => expect(hitungProgres(h({ terkunci: true, peserta: 0 })).status).toBe("TERKUNCI"));
});

describe("filterDariQuery", () => {
   test("kosong dibuang", () =>
      expect(filterDariQuery({ id_periode_pendaftaran: "", id_jenis_program_periode_pendaftaran: "", id_jenis_seleksi: "", status: "", search: " " })).toEqual({}));
   test("status asing dibuang, search di-trim", () => expect(filterDariQuery({ status: "SELESAI", search: " tpa " })).toEqual({ search: "tpa" }));
});

test("saringDanPotong menyaring status sebelum paging", () => {
   const rows = ["LENGKAP", "BELUM_LENGKAP", "LENGKAP", "LENGKAP"].map((s, i) => ({ i, progres: { status: s } as Progres }));
   expect(saringDanPotong(rows, "LENGKAP", { take: 2, skip: 2 })).toEqual({ data: [rows[3]], total: 3 });
   expect(saringDanPotong(rows, undefined, { take: 2, skip: 0 }).total).toBe(4);
});

test("ringkasPengisian", () =>
   expect(ringkasPengisian(["LENGKAP", "TERKUNCI", "LENGKAP", "BELUM_LENGKAP"])).toEqual({ jadwal: 4, belum_lengkap: 1, lengkap: 2, tanpa_peserta: 0, terkunci: 1 }));

test("label dan pola cache", () => {
   expect(LABEL_STATUS_PENGISIAN).toEqual({ BELUM_LENGKAP: "Belum lengkap", LENGKAP: "Lengkap", TANPA_PESERTA: "Tanpa peserta", TERKUNCI: "Terkunci" });
   expect(POLA_CACHE_KELULUSAN as readonly string[]).toContain(POLA_CACHE_PENGISIAN);
});
