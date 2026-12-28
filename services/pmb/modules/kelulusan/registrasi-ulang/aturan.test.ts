import { describe, expect, test } from "bun:test";
import { POLA_CACHE_DAFTAR_ULANG } from "../../daftar-ulang/aturan";
import { POLA_CACHE_KELULUSAN } from "../aturan";
import { bangunWhereRegistrasi, filterDariQuery, kunciCacheHarian, PESAN_BELUM_KONFIRMASI, PESAN_LUAR_CAKUPAN, pilahTargetLunas, TTL_DAFTAR, URUTAN_REGISTRASI } from "./aturan";

const H = new Date("2026-12-16");
const dasar = {
   pilihan_prodi_pendaftar: { some: { status_lulus: "DITERIMA" } },
   jenis_program_periode_pendaftaran: { kelulusan_ditetapkan_pada: { not: null } },
   periode_pendaftaran: { tanggal_pengumuman: { lte: H } },
};

describe("bangunWhereRegistrasi", () => {
   test("tanpa filter: diterima dan sudah diumumkan, nonaktif ikut", () => {
      const w = bangunWhereRegistrasi({}, H);
      expect(w).toEqual(dasar);
      expect(w).not.toHaveProperty("aktif");
   });

   test("filter periode, jenis program, prodi", () => {
      expect(bangunWhereRegistrasi({ id_periode_pendaftaran: "p" }, H)).toEqual({ ...dasar, id_periode_pendaftaran: "p" });
      expect(bangunWhereRegistrasi({ id_jenis_program: "j" }, H)).toEqual({
         ...dasar,
         jenis_program_periode_pendaftaran: { kelulusan_ditetapkan_pada: { not: null }, id_jenis_program: "j" },
      });
      expect(bangunWhereRegistrasi({ id_program_studi: "00000000-0000-0000-0000-000000000005" }, H)).toEqual({
         ...dasar,
         pilihan_prodi_pendaftar: { some: { status_lulus: "DITERIMA", id_program_studi: "00000000-0000-0000-0000-000000000005" } },
      });
   });

   test("status", () => {
      expect(bangunWhereRegistrasi({ status: "BELUM" }, H).daftar_ulang_pendaftar).toBeNull();
      expect(bangunWhereRegistrasi({ status: "MENUNGGU_PEMBAYARAN" }, H).daftar_ulang_pendaftar).toEqual({ lunas_pada: null });
      expect(bangunWhereRegistrasi({ status: "LUNAS" }, H).daftar_ulang_pendaftar).toEqual({ lunas_pada: { not: null } });
      expect(bangunWhereRegistrasi({ status: "" }, H)).not.toHaveProperty("daftar_ulang_pendaftar");
   });

   test("search mencari nama, kode, NIK, HP, email, NIM", () => {
      const w = bangunWhereRegistrasi({ search: "budi" }, H);
      const isi = { contains: "budi", mode: "insensitive" };
      expect(w.OR).toEqual([
         { nama_mahasiswa: isi },
         { kode_pendaftar: isi },
         { nik: isi },
         { handphone: isi },
         { email: isi },
         { daftar_ulang_pendaftar: { nim: { contains: "budi" } } },
      ]);
   });

   test("urutan nama lalu id", () => expect(URUTAN_REGISTRASI).toEqual([{ nama_mahasiswa: "asc" }, { id: "asc" }]));
});

describe("filterDariQuery", () => {
   test("string kosong dibuang, prodi diteruskan, search di-trim", () =>
      expect(filterDariQuery({ id_periode_pendaftaran: "", id_program_studi: "00000000-0000-0000-0000-000000000007", status: "", search: "  x " })).toEqual({ id_program_studi: "00000000-0000-0000-0000-000000000007", search: "x" }));
   test("status dan jenis program diteruskan", () =>
      expect(filterDariQuery({ id_jenis_program: "j", status: "LUNAS" })).toEqual({ id_jenis_program: "j", status: "LUNAS" }));
});

describe("pilahTargetLunas", () => {
   test("pilah lunas, belum konfirmasi, dan di luar cakupan", () => {
      const hasil = pilahTargetLunas(
         ["a", "b", "c", "x"],
         [
            { id: "a", kode: "A", dikonfirmasi_pada: "2026-12-02", lunas: false, dalam_cakupan: true },
            { id: "b", kode: "B", dikonfirmasi_pada: "2026-12-01", lunas: true, dalam_cakupan: true },
            { id: "c", kode: "C", dikonfirmasi_pada: null, lunas: false, dalam_cakupan: true },
         ],
      );
      expect(hasil).toEqual({
         proses: [{ id: "a", kode: "A" }],
         sudah: 1,
         gagal: [
            { kode: "C", pesan: PESAN_BELUM_KONFIRMASI },
            { kode: "x", pesan: PESAN_LUAR_CAKUPAN },
         ],
      });
   });

   test("urut waktu konfirmasi lalu kode; id ganda sekali", () => {
      const hasil = pilahTargetLunas(
         ["b3", "b2", "b1", "b3"],
         [
            { id: "b3", kode: "B3", dikonfirmasi_pada: "2026-12-02T00:00:00Z", lunas: false, dalam_cakupan: true },
            { id: "b2", kode: "B2", dikonfirmasi_pada: new Date("2026-12-02T00:00:00Z"), lunas: false, dalam_cakupan: true },
            { id: "b1", kode: "B9", dikonfirmasi_pada: "2026-12-01T00:00:00Z", lunas: false, dalam_cakupan: true },
         ],
      );
      expect(hasil.proses.map((p) => p.kode)).toEqual(["B9", "B2", "B3"]);
   });

   test("di luar cakupan tapi ada: pakai kode pendaftar, bukan id", () => {
      const hasil = pilahTargetLunas(["d"], [{ id: "d", kode: "D-01", dikonfirmasi_pada: "2026-12-01", lunas: false, dalam_cakupan: false }]);
      expect(hasil).toEqual({ proses: [], sudah: 0, gagal: [{ kode: "D-01", pesan: PESAN_LUAR_CAKUPAN }] });
   });

   test("di luar cakupan yang sudah lunas tetap ditolak, bukan dihitung sudah", () => {
      const hasil = pilahTargetLunas(["e"], [{ id: "e", kode: "E", dikonfirmasi_pada: "2026-12-01", lunas: true, dalam_cakupan: false }]);
      expect(hasil.sudah).toBe(0);
      expect(hasil.gagal).toEqual([{ kode: "E", pesan: PESAN_LUAR_CAKUPAN }]);
   });

   test("pesan", () => {
      expect(PESAN_LUAR_CAKUPAN).toBe("Bukan pendaftar diterima yang sudah diumumkan.");
      expect(PESAN_BELUM_KONFIRMASI).toBe("Belum mengonfirmasi daftar ulang.");
   });
});

describe("pola cache", () => {
   test("mutasi daftar ulang dan kelulusan menghapus cache registrasi ulang", () => {
      expect(POLA_CACHE_DAFTAR_ULANG).toContain("GET:/kelulusan/registrasi-ulang*");
      expect(POLA_CACHE_KELULUSAN).toContain("GET:/kelulusan/registrasi-ulang*");
   });
});

describe("cache harian", () => {
   test("kunci cache memuat tanggal, agar daftar berganti saat lewat tengah malam", () =>
      expect(kunciCacheHarian("GET:/kelulusan/registrasi-ulang?page=0", "2026-12-16")).toBe("GET:/kelulusan/registrasi-ulang?page=0|2026-12-16"));
   test("TTL daftar 60 detik, agar perubahan pendaftar/periode tidak basi lama", () => expect(TTL_DAFTAR).toBe(60));
});
