import { describe, expect, test } from "bun:test";
import { alasanKartu, alasanTolakUnggahFoto, bagiPeserta } from "./aturan";

const peserta = [
   { id: "p3", kode: "003" },
   { id: "p1", kode: "001" },
   { id: "p2", kode: "002" },
];

describe("bagiPeserta", () => {
   test("kapasitas pas: isi ruang sesuai urutan, urut kode", () => {
      const hasil = bagiPeserta(peserta, [
         { id: "A", sisa: 2 },
         { id: "B", sisa: 5 },
      ]);
      expect(hasil.penempatan).toEqual([
         { id_pendaftar: "p1", id_ruang_jadwal_seleksi: "A" },
         { id_pendaftar: "p2", id_ruang_jadwal_seleksi: "A" },
         { id_pendaftar: "p3", id_ruang_jadwal_seleksi: "B" },
      ]);
      expect(hasil.belum_dapat_ruang).toEqual([]);
   });

   test("kapasitas kurang: sisanya belum dapat ruang", () => {
      const hasil = bagiPeserta(peserta, [{ id: "A", sisa: 1 }]);
      expect(hasil.penempatan).toEqual([{ id_pendaftar: "p1", id_ruang_jadwal_seleksi: "A" }]);
      expect(hasil.belum_dapat_ruang).toEqual(["p2", "p3"]);
   });

   test("ruang sisa 0 atau negatif dilewati", () => {
      const hasil = bagiPeserta(peserta, [
         { id: "A", sisa: 0 },
         { id: "B", sisa: -2 },
         { id: "C", sisa: 3 },
      ]);
      expect(hasil.penempatan.every((p) => p.id_ruang_jadwal_seleksi === "C")).toBe(true);
      expect(hasil.penempatan).toHaveLength(3);
   });

   test("tanpa ruang: semua belum dapat ruang", () => {
      expect(bagiPeserta(peserta, [])).toEqual({ penempatan: [], belum_dapat_ruang: ["p1", "p2", "p3"] });
   });
});

describe("alasanKartu", () => {
   test("berkas belum terverifikasi", () =>
      expect(alasanKartu({ status: "PERLU_VERIFIKASI", jadwal: [{ punya_ruang: true }] })).toBe("Berkas belum terverifikasi."));
   test("belum ada jadwal", () => expect(alasanKartu({ status: "TERVERIFIKASI", jadwal: [] })).toBe("Jadwal seleksi belum ditetapkan."));
   test("ada tahapan tanpa ruang", () =>
      expect(alasanKartu({ status: "TERVERIFIKASI", jadwal: [{ punya_ruang: true }, { punya_ruang: false }] })).toBe(
         "Ruang ujian belum ditetapkan.",
      ));
   test("tersedia", () => expect(alasanKartu({ status: "TERVERIFIKASI", jadwal: [{ punya_ruang: true }] })).toBeNull());
});

describe("alasanTolakUnggahFoto", () => {
   const dasar = { final: true, terkunci: null, batas: null, hari: "2026-12-12" };
   test("final tanpa foto boleh walau batas perbaikan NULL", () => expect(alasanTolakUnggahFoto({ ...dasar, status: null })).toBeNull());
   test("final TIDAK_VALID tanpa batas ditolak", () =>
      expect(alasanTolakUnggahFoto({ ...dasar, status: "TIDAK_VALID" })).toBe("Masa perbaikan berkas tidak dibuka."));
   test("final TIDAK_VALID pada hari batas boleh", () =>
      expect(alasanTolakUnggahFoto({ ...dasar, status: "TIDAK_VALID", batas: "2026-12-12" })).toBeNull());
   test("final VALID ditolak", () =>
      expect(alasanTolakUnggahFoto({ ...dasar, status: "VALID" })).toBe("Foto tidak dalam status perlu perbaikan."));
   test("belum final dan terkunci", () =>
      expect(alasanTolakUnggahFoto({ ...dasar, final: false, terkunci: "X", status: null })).toBe("X"));
   test("belum final tidak terkunci", () => expect(alasanTolakUnggahFoto({ ...dasar, final: false, status: "VALID" })).toBeNull());
});

import { POLA_CACHE_RUANG, ringkasPerbaikan, tahapanDenganRuangPendaftar } from "./aturan";

describe("POLA_CACHE_RUANG", () => {
   test("mencakup semua tampilan yang menampilkan ruang jadwal", () => {
      expect(POLA_CACHE_RUANG).toEqual(
         expect.arrayContaining([
            "GET:/pengaturan/jadwal-seleksi*",
            "GET:/pengaturan/periode-pendaftaran*",
            "GET:/pengaturan/seleksi-pendaftaran*",
            "GET:/pendaftar*",
         ]),
      );
   });
});

describe("ringkasPerbaikan", () => {
   const dasar = { final: true, berkas_tidak_valid: 0, berkas_wajib: 2, berkas_terisi: 2 };
   test("foto belum ada dipisah dari jumlah berkas", () => {
      expect(ringkasPerbaikan({ ...dasar, foto_ada: false, status_foto: null })).toEqual({ jumlah: 0, foto_perlu: true });
   });
   test("foto TIDAK_VALID ikut jumlah berkas", () => {
      expect(ringkasPerbaikan({ ...dasar, berkas_tidak_valid: 1, foto_ada: true, status_foto: "TIDAK_VALID" })).toEqual({ jumlah: 2, foto_perlu: false });
   });
   test("belum final tidak ada perbaikan", () => {
      expect(ringkasPerbaikan({ ...dasar, final: false, berkas_terisi: 0, foto_ada: false, status_foto: null })).toEqual({ jumlah: 0, foto_perlu: false });
   });
});

describe("tahapanDenganRuangPendaftar", () => {
   const tahapan = [
      { id: "s1", nama: "Tulis", jadwal: { id: "j1", ruang: "R101, R102" } },
      { id: "s2", nama: "Wawancara", jadwal: { id: "j2", ruang: "R201" } },
      { id: "s3", nama: "Lain", jadwal: null },
   ];
   test("ruang jadwal diganti ruang pendaftar sendiri; belum ditempatkan jadi null", () => {
      const hasil = tahapanDenganRuangPendaftar(tahapan, [
         { id_jadwal: "j1", ruang: "R102 — Lab" },
         { id_jadwal: "j2", ruang: null },
      ]);
      expect(hasil.map((t) => t.jadwal?.ruang ?? null)).toEqual(["R102 — Lab", null, null]);
   });
});
