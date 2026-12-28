import { expect, test } from "bun:test";
import { labelPeriode, statusSeleksi, tahapanBisaDiisi, tahapSeleksi, whereCari, wherePeminat, wherePendaftarOds, whereVerifikasi } from "./aturan";

test("whereCari kosong atau spasi tidak memfilter", () => {
   expect(whereCari(undefined)).toEqual({});
   expect(whereCari("   ")).toEqual({});
});

test("whereCari memangkas dan mencari di lima kolom", () => {
   const w = whereCari("  budi ") as { OR: Record<string, { contains: string; mode: string }>[] };
   expect(w.OR.map((o) => Object.keys(o)[0])).toEqual(["nama_mahasiswa", "kode_pendaftar", "nik", "handphone", "email"]);
   expect(w.OR[0].nama_mahasiswa).toEqual({ contains: "budi", mode: "insensitive" });
});

test("wherePeminat: lingkup ODS, kebalikan definisi pendaftar, filter dihubungi", () => {
   const w = wherePeminat({ id_periode_pendaftaran: "p1", sudah_dihubungi: "TIDAK" });
   expect(w).toMatchObject({
      periode_pendaftaran: { proses_seleksi: "ODS" },
      id_periode_pendaftaran: "p1",
      NOT: { aktif: "IYA", status_bayar_formulir: "IYA" },
      sudah_dihubungi: "TIDAK",
   });
});

test("wherePendaftarOds: aktif dan sudah bayar, tanpa filter dihubungi", () => {
   const w = wherePendaftarOds({ sudah_dihubungi: "IYA" });
   expect(w).toMatchObject({ periode_pendaftaran: { proses_seleksi: "ODS" }, aktif: "IYA", status_bayar_formulir: "IYA" });
   expect(w).not.toHaveProperty("sudah_dihubungi");
});

test("labelPeriode", () => {
   expect(labelPeriode({ periode: { nama: "2026/2027 Ganjil" }, jalur_pendaftaran: { nama: "ODS Pascasarjana" } })).toBe("ODS Pascasarjana — 2026/2027 Ganjil");
});

test("tahapanBisaDiisi hanya tahapan bernilai atau wajib", () => {
   expect(tahapanBisaDiisi({ bernilai: true, wajib: false })).toBe(true);
   expect(tahapanBisaDiisi({ bernilai: false, wajib: true })).toBe(true);
   expect(tahapanBisaDiisi({ bernilai: false, wajib: false })).toBe(false);
});

test("statusSeleksi", () => {
   expect(statusSeleksi([])).toBe("BELUM_ADA_JADWAL");
   expect(statusSeleksi([{ hadir: null }, { hadir: null }])).toBe("BELUM_DIISI");
   expect(statusSeleksi([{ hadir: true }, { hadir: null }])).toBe("SEBAGIAN");
   expect(statusSeleksi([{ hadir: true }, { hadir: false }])).toBe("LENGKAP");
});

test("whereVerifikasi: SUDAH = id terverifikasi, BELUM = selain itu, kosong = tanpa filter", () => {
   expect(whereVerifikasi(undefined, ["a"])).toEqual({});
   expect(whereVerifikasi("SUDAH", ["a", "b"])).toEqual({ id: { in: ["a", "b"] } });
   expect(whereVerifikasi("BELUM", ["a"])).toEqual({ id: { notIn: ["a"] } });
});

test("wherePeminat: prodi, status akun, dan rentang tanggal; tetap hanya peminat", () => {
   const w = wherePeminat({ id_program_studi: ["a", "b"], status_akun: "BELUM_BAYAR", tanggal_dari: "2026-12-01", tanggal_sampai: "2026-12-27" });
   expect(w).toMatchObject({
      NOT: { aktif: "IYA", status_bayar_formulir: "IYA" },
      pilihan_prodi_pendaftar: { some: { id_program_studi: { in: ["a", "b"] } } },
      aktif: "IYA",
      status_bayar_formulir: "TIDAK",
      tanggal_daftar: { gte: new Date("2026-12-01"), lte: new Date("2026-12-27") },
   });
   expect(wherePeminat({ tanggal_sampai: "2026-12-27" }).tanggal_daftar).toEqual({ lte: new Date("2026-12-27") });
   expect(wherePeminat({ id_program_studi: [] })).not.toHaveProperty("pilihan_prodi_pendaftar");
});

test("tahapSeleksi mengikuti urutan jadwal, nilai, penetapan, pengumuman", () => {
   const dasar = { tahapan: [{ bernilai: true, hadir: true, nilai: 80 }], status_lulus: [null], ditetapkan: false, diumumkan: false };
   expect(tahapSeleksi({ ...dasar, tahapan: [] })).toBe("PERLU_DIJADWALKAN");
   expect(tahapSeleksi({ ...dasar, tahapan: [{ bernilai: true, hadir: null, nilai: null }] })).toBe("PERLU_DINILAI");
   expect(tahapSeleksi({ ...dasar, tahapan: [{ bernilai: true, hadir: true, nilai: null }] })).toBe("PERLU_DINILAI");
   expect(tahapSeleksi({ ...dasar, tahapan: [{ bernilai: true, hadir: false, nilai: null }] })).toBe("PERLU_DILULUSKAN");
   expect(tahapSeleksi({ ...dasar, tahapan: [{ bernilai: false, hadir: true, nilai: null }] })).toBe("PERLU_DILULUSKAN");
   expect(tahapSeleksi(dasar)).toBe("PERLU_DILULUSKAN");
   expect(tahapSeleksi({ ...dasar, status_lulus: ["DITERIMA"], ditetapkan: true })).toBe("MENUNGGU_PENGUMUMAN");
   expect(tahapSeleksi({ ...dasar, status_lulus: ["DITOLAK", "DITERIMA"], ditetapkan: true, diumumkan: true })).toBe("LULUS");
   expect(tahapSeleksi({ ...dasar, status_lulus: ["DITOLAK"], ditetapkan: true, diumumkan: true })).toBe("TIDAK_LULUS");
});

test("tahapSeleksi: layak setelah penetapan tetapi belum punya status kelulusan", () => {
   expect(tahapSeleksi({ tahapan: [{ bernilai: true, hadir: null, nilai: null }], status_lulus: [null], ditetapkan: true, diumumkan: true })).toBe("PERLU_DINILAI");
});
