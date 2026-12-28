import { expect, test } from "bun:test";
import { filterProdi, hitungPerJenjang, parseFilterProdi, ringkasanProdi } from "./prodi";
import { makeProdi } from "@/test/factories";

const F1 = "00000000-0000-4000-8000-0000000000f1";
const F2 = "00000000-0000-4000-8000-0000000000f2";
const P1 = "00000000-0000-4000-8000-000000000001";
const P2 = "00000000-0000-4000-8000-000000000002";
const P3 = "00000000-0000-4000-8000-000000000003";

const list = [
   makeProdi({ id: P1, nama: "Hukum Keluarga", jenjang: "S1", fakultas: { id: F1, nama: "Syariah", nama_singkat: "FSH" } }),
   makeProdi({ id: P2, nama: "Pendidikan Agama Islam", jenjang: "S1", fakultas: { id: F2, nama: "Tarbiyah", nama_singkat: "FTK" } }),
   makeProdi({ id: P3, nama: "Pendidikan Agama Islam", jenjang: "S2", fakultas: { id: F2, nama: "Tarbiyah", nama_singkat: "FTK" } }),
];

test("q case-insensitive & trim", () => expect(filterProdi(list, { q: "  HUKUM " }).map((x) => x.id)).toEqual([P1]));
test("q kosong = semua", () => expect(filterProdi(list, { q: "   " })).toHaveLength(3));
test("jenjang + fakultas", () => expect(filterProdi(list, { jenjang: "S1", idFakultas: F2 }).map((x) => x.id)).toEqual([P2]));

test("ringkasan pakai prospek", () => expect(ringkasanProdi(makeProdi({ prospek_karier: "A", deskripsi: "D" }))).toBe("A"));
test("ringkasan fallback deskripsi", () => expect(ringkasanProdi(makeProdi({ prospek_karier: "  ", deskripsi: "D" }))).toBe("D"));
test("ringkasan null bila keduanya kosong", () => expect(ringkasanProdi(makeProdi())).toBeNull());

test("hitungPerJenjang semua kunci ada", () =>
   expect(hitungPerJenjang(list)).toEqual({ D4: 0, S1: 2, Profesi: 0, S2: 1, S3: 0 }));

test("parseFilterProdi abaikan nilai tak valid", () => {
   expect(parseFilterProdi(new URLSearchParams("jenjang=S9&fakultas=abc&q=hukum"))).toEqual({ q: "hukum" });
   expect(parseFilterProdi(new URLSearchParams(`jenjang=S1&fakultas=${F2}`))).toEqual({ jenjang: "S1", idFakultas: F2 });
});
