import { describe, expect, test } from "bun:test";
import { POLA_CACHE_KELULUSAN } from "../../kelulusan/aturan";
import { filterDariQuery, hitungNilaiPendaftar, kolomTahapan, LABEL_STATUS_NILAI, lingkupNilai, potong, ringkasNilai, teksNilaiTahapan, type RincianTahapan, type TahapanJadwal } from "./aturan";

const A: TahapanJadwal = { id_jadwal: "a", nama: "A", bernilai: true, persentase: 60, wajib: false };
const B: TahapanJadwal = { id_jadwal: "b", nama: "B", bernilai: true, persentase: 40, wajib: false };
const W: TahapanJadwal = { id_jadwal: "w", nama: "W", bernilai: false, persentase: 0, wajib: true };

describe("hitungNilaiPendaftar", () => {
   test("berbobot", () => {
      const h = hitungNilaiPendaftar(
         [A, B, W],
         [
            { id_jadwal: "a", hadir: true, nilai: 80 },
            { id_jadwal: "b", hadir: true, nilai: 90.5 },
         ],
      );
      expect(h).toMatchObject({ nilai_akhir: 84.2, status: "LENGKAP", alasan: null });
      expect(h.tahapan[2]).toEqual({ nama: "W", bernilai: false, persentase: 0, wajib: true, hadir: null, nilai: null });
   });

   test("tidak hadir tidak wajib dapat 0", () => {
      const h = hitungNilaiPendaftar(
         [
            { ...A, persentase: 50 },
            { ...B, persentase: 50 },
         ],
         [
            { id_jadwal: "a", hadir: true, nilai: 80 },
            { id_jadwal: "b", hadir: false, nilai: null },
         ],
      );
      expect(h).toMatchObject({ nilai_akhir: 40, status: "LENGKAP" });
   });

   test("nilai kosong", () => {
      const h = hitungNilaiPendaftar([A, B], [{ id_jadwal: "a", hadir: true, nilai: 80 }]);
      expect(h).toMatchObject({ nilai_akhir: null, status: "BELUM_LENGKAP", alasan: "Nilai belum diisi: B" });
   });

   test("tidak hadir wajib menang", () => {
      const h = hitungNilaiPendaftar([A, W], [{ id_jadwal: "w", hadir: false, nilai: null }]);
      expect(h).toMatchObject({ nilai_akhir: null, status: "TIDAK_HADIR", alasan: "Tidak hadir: W" });
   });

   test("tanpa tahapan bernilai", () => {
      expect(hitungNilaiPendaftar([W], [])).toMatchObject({ nilai_akhir: null, status: "TANPA_TAHAPAN", alasan: "Tidak ada tahapan bernilai." });
      expect(hitungNilaiPendaftar([], [])).toMatchObject({ status: "TANPA_TAHAPAN", tahapan: [] });
   });
});

test("ringkasNilai", () => {
   expect(ringkasNilai(["LENGKAP", "LENGKAP", "TIDAK_HADIR", "BELUM_LENGKAP", "TANPA_TAHAPAN"])).toEqual({
      peserta: 5,
      lengkap: 2,
      belum_lengkap: 1,
      tidak_hadir: 1,
      tanpa_tahapan: 1,
   });
});

const r = (t: TahapanJadwal, hadir: boolean | null, nilai: number | null): RincianTahapan => ({
   nama: t.nama,
   bernilai: t.bernilai,
   persentase: t.persentase,
   wajib: t.wajib,
   hadir,
   nilai,
});

test("kolomTahapan", () => {
   expect(kolomTahapan([{ tahapan: [r(A, true, 1), r(B, true, 2)] }, { tahapan: [r(W, null, null), r(A, true, 3)] }])).toEqual(["A", "B", "W"]);
});

test("teksNilaiTahapan", () => {
   expect(teksNilaiTahapan(r(A, false, null))).toBe("Tidak hadir");
   expect(teksNilaiTahapan(r(W, true, null))).toBe("Hadir");
   expect(teksNilaiTahapan(r(A, null, null))).toBe("");
   expect(teksNilaiTahapan(r(A, true, 80))).toBe(80);
});

test("LABEL_STATUS_NILAI", () => {
   expect(LABEL_STATUS_NILAI).toEqual({
      LENGKAP: "Lengkap",
      BELUM_LENGKAP: "Belum lengkap",
      TIDAK_HADIR: "Tidak hadir tahapan wajib",
      TANPA_TAHAPAN: "Tanpa tahapan bernilai",
   });
});

test("filterDariQuery", () => {
   expect(filterDariQuery({ id_periode_pendaftaran: "", id_jenis_program: "", id_program_studi: "", search: "" })).toEqual({});
   expect(filterDariQuery({ id_periode_pendaftaran: "p", id_jenis_program: "j", id_program_studi: "00000000-0000-0000-0000-000000000012", search: "  budi " })).toEqual({
      id_periode_pendaftaran: "p",
      id_jenis_program: "j",
      id_program_studi: "00000000-0000-0000-0000-000000000012",
      search: "budi",
   });
});

/** Gabungkan kondisi SQL menjadi teks + nilai bind agar mudah diperiksa. */
const sql = (f: Parameters<typeof lingkupNilai>[0]) => {
   const k = lingkupNilai(f);
   return { teks: k.map((x) => x.sql).join(" AND "), nilai: k.flatMap((x) => x.values) };
};

describe("lingkupNilai (filter di SQL, tanpa daftar id)", () => {
   test("tanpa filter: aktif, final, punya jadwal; tanpa nilai bind", () => {
      const { teks, nilai } = sql({});
      expect(teks).toContain("p.aktif = 'IYA'");
      expect(teks).toContain("p.finalisasi_data = 'IYA'");
      expect(teks).toContain("FROM jadwal_seleksi_pendaftaran");
      expect(nilai).toEqual([]);
   });

   test("periode, jenis program, prodi di pilihan mana pun", () => {
      const { teks, nilai } = sql({ id_periode_pendaftaran: "p", id_jenis_program: "j", id_program_studi: "00000000-0000-0000-0000-000000000012" });
      expect(teks).toContain("p.id_periode_pendaftaran = ?::uuid");
      expect(teks).toContain("id_jenis_program = ?::uuid");
      expect(teks).toContain("EXISTS (SELECT 1 FROM pilihan_prodi_pendaftar x WHERE x.id_pendaftar = p.id AND x.id_program_studi = ?::uuid)");
      expect(nilai).toEqual(["p", "j", "00000000-0000-0000-0000-000000000012"]);
   });

   test("cari nama, kode, NIK tanpa membedakan huruf; wildcard di-escape", () => {
      const { teks, nilai } = sql({ search: "a_b%" });
      expect(teks).toContain("(p.nama_mahasiswa ILIKE ? OR p.kode_pendaftar ILIKE ? OR p.nik ILIKE ?)");
      expect(nilai).toEqual(["%a\\_b\\%%", "%a\\_b\\%%", "%a\\_b\\%%"]);
   });
});

test("potong", () => {
   expect(potong([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
   expect(potong([], 2)).toEqual([]);
});

test("pola cache kelulusan menghapus cache nilai seleksi", () => {
   expect(POLA_CACHE_KELULUSAN as readonly string[]).toContain("GET:/seleksi/nilai-seleksi*");
});
