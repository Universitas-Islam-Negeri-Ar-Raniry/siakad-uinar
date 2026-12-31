import { expect, test } from "bun:test";
import { alasanTidakBisaMengajukan, teksKosong, type SyaratPengajuan } from "./aturan";

const syarat = (isi: Partial<SyaratPengajuan> = {}): SyaratPengajuan => ({
   sudah_keluar: false,
   punya_tugas_akhir: false,
   proposal: null,
   minimal_sks_lulus: 110,
   sks_lulus: 110,
   ...isi,
});

test("boleh mengajukan tepat di batas SKS", () => {
   expect(alasanTidakBisaMengajukan(syarat())).toBeNull();
   expect(alasanTidakBisaMengajukan(syarat({ sks_lulus: 109 }))).toContain("minimal 110 SKS");
});

test("batas kosong berarti belum dibuka, sedangkan batas nol berarti dibuka", () => {
   expect(alasanTidakBisaMengajukan(syarat({ minimal_sks_lulus: null }))).toContain("belum dibuka");
   expect(alasanTidakBisaMengajukan(syarat({ minimal_sks_lulus: 0, sks_lulus: 0 }))).toBeNull();
});

test("proposal terkunci selama diperiksa dan setelah disetujui", () => {
   expect(alasanTidakBisaMengajukan(syarat({ proposal: { status: "DIAJUKAN" } }))).toContain("sedang diperiksa");
   expect(alasanTidakBisaMengajukan(syarat({ proposal: { status: "AKTIF" } }))).toContain("sudah disetujui");
   expect(alasanTidakBisaMengajukan(syarat({ proposal: { status: null } }))).toContain("sudah disetujui");
});

test("revisi tidak memeriksa ulang SKS, ajukan ulang memeriksanya", () => {
   expect(alasanTidakBisaMengajukan(syarat({ proposal: { status: "REVISI" }, minimal_sks_lulus: null }))).toBeNull();
   expect(alasanTidakBisaMengajukan(syarat({ proposal: { status: "DITOLAK" }, sks_lulus: 1 }))).toContain("SKS lulus Anda 1");
   expect(alasanTidakBisaMengajukan(syarat({ proposal: { status: "DITOLAK" } }))).toBeNull();
});

test("tugas akhir dan status keluar menutup pengajuan", () => {
   expect(alasanTidakBisaMengajukan(syarat({ punya_tugas_akhir: true, proposal: { status: "REVISI" } }))).toContain("tugas akhir");
   expect(alasanTidakBisaMengajukan(syarat({ sudah_keluar: true }))).toContain("lulus atau keluar");
});

test("abstrak yang hanya berisi tag dianggap kosong", () => {
   expect(teksKosong("<p>&nbsp;</p><br>")).toBe(true);
   expect(teksKosong("<p>Isi</p>")).toBe(false);
});
