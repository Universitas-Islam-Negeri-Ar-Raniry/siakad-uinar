import { describe, expect, test } from "bun:test";
import {
   hariIniWib,
   masaStudiSemester,
   rasio,
   ringkasAkreditasi,
   ringkasKehadiran,
   ringkasLulusan,
   ringkasLulusanTahunan,
   ringkasMahasiswaPerProdi,
   ringkasPembelajaran,
   statusPeriode,
   urutkanPeminatProdi,
} from "./hitung";

describe("hariIniWib", () => {
   test("memakai tanggal WIB, bukan UTC", () => {
      expect(hariIniWib(new Date("2026-12-27T18:00:00Z"))).toBe("2026-12-28");
   });
});

describe("statusPeriode", () => {
   const periode = { status: "AKTIF", tanggal_awal_kuliah: "2026-02-23T00:00:00.000Z", tanggal_akhir_kuliah: "2026-06-27T00:00:00.000Z" };

   test("mengikuti tanggal kuliah, termasuk hari terakhir", () => {
      expect(statusPeriode(periode, "2026-02-22")).toBe("belum_mulai");
      expect(statusPeriode(periode, "2026-06-27")).toBe("berjalan");
      expect(statusPeriode(periode, "2026-06-28")).toBe("selesai");
   });

   test("tanpa tanggal kuliah mengikuti status periode", () => {
      const kosong = { tanggal_awal_kuliah: null, tanggal_akhir_kuliah: null };
      expect(statusPeriode({ ...kosong, status: "AKTIF" }, "2026-06-28")).toBe("berjalan");
      expect(statusPeriode({ ...kosong, status: "TIDAK_AKTIF" }, "2026-06-28")).toBe("selesai");
   });
});

describe("rasio", () => {
   test("null bila pembagi nol", () => {
      expect(rasio(100, 0)).toBeNull();
      expect(rasio(100, 8)).toBe(12.5);
   });
});

describe("masaStudiSemester", () => {
   test("semester masuk ikut dihitung", () => {
      expect(masaStudiSemester(20221, 20252)).toBe(8);
      expect(masaStudiSemester(20252, 20252)).toBe(1);
   });
});

describe("ringkasAkreditasi", () => {
   const prodi = (nama: string, peringkat: string | null, berakhir: string | null) => ({
      id: nama,
      nama,
      tingkat_pend: { jenjang: "S1" },
      akreditasi_program_studi: {
         tanggal_berakhir_akreditasi: berakhir && `${berakhir}T00:00:00.000Z`,
         akreditasi: peringkat ? { nama: peringkat } : null,
      },
   });

   test("mengelompokkan peringkat dan memisahkan yang berakhir, segera berakhir, dan belum diisi", () => {
      const hasil = ringkasAkreditasi(
         [
            prodi("Lewat", "Unggul", "2026-12-27"),
            prodi("Hari ini", "Unggul", "2026-12-28"),
            prodi("Tepat setahun", "B", "2027-12-28"),
            prodi("Masih lama", "B", "2027-12-29"),
            prodi("Kosong", null, null),
            prodi("Tidak terakreditasi", "Tidak Terakreditasi/Kadaluwarsa", null),
            { id: "Tanpa baris", nama: "Tanpa baris", tingkat_pend: { jenjang: "S2" }, akreditasi_program_studi: null },
         ],
         "2026-12-28",
      );

      expect(hasil.total).toBe(7);
      expect(hasil.kedaluwarsa).toBe(2);
      expect(hasil.per_peringkat).toEqual([
         { peringkat: "Unggul", jumlah: 1 },
         { peringkat: "B", jumlah: 2 },
      ]);
      expect(hasil.berakhir.map((item) => item.nama)).toEqual(["S1 Lewat"]);
      expect(hasil.segera_berakhir.map((item) => item.nama)).toEqual(["S1 Hari ini", "S1 Tepat setahun"]);
      expect(hasil.belum_diisi).toBe(2);
      expect(hasil.per_prodi.map((item) => [item.id, item.kondisi])).toEqual([
         ["Lewat", "kedaluwarsa"],
         ["Tidak terakreditasi", "kedaluwarsa"],
         ["Hari ini", "segera_berakhir"],
         ["Tepat setahun", "segera_berakhir"],
         ["Kosong", "belum_diisi"],
         ["Tanpa baris", "belum_diisi"],
         ["Masih lama", "berlaku"],
      ]);
   });

   test("urutan peringkat tetap, bukan menurut jumlah", () => {
      const hasil = ringkasAkreditasi(
         [prodi("a", "B", null), prodi("b", "B", null), prodi("c", "Unggul", null), prodi("d", "Peringkat baru", null)],
         "2026-12-28",
      );
      expect(hasil.per_peringkat.map((item) => item.peringkat)).toEqual(["Unggul", "B", "Peringkat baru"]);
   });
});

describe("ringkasLulusan", () => {
   const lulus = (jenjang: string, batas: number, masuk: number, ipk: number | null, keluar = 20252) => ({
      ipk,
      id_periode_keluar: keluar,
      riwayat_pendidikan: { id_periode_masuk: masuk, program_studi: { tingkat_pend: { jenjang, masa_studi: batas } } },
   });

   test("dihitung per jenjang dengan urutan tetap", () => {
      const hasil = ringkasLulusan([lulus("S2", 4, 20241, 3.9), lulus("S1", 8, 20221, 3.5), lulus("S1", 8, 20212, 3)]);

      expect(hasil.jumlah).toBe(3);
      expect(hasil.per_jenjang).toEqual([
         {
            jenjang: "S1",
            jumlah: 2,
            rerata_ipk: 3.25,
            terhitung_ipk: 2,
            rerata_masa_studi: 8.5,
            batas_masa_studi: 8,
            tepat_waktu: 1,
            terhitung: 2,
         },
         {
            jenjang: "S2",
            jumlah: 1,
            rerata_ipk: 3.9,
            terhitung_ipk: 1,
            rerata_masa_studi: 4,
            batas_masa_studi: 4,
            tepat_waktu: 1,
            terhitung: 1,
         },
      ]);
   });

   test("IPK kosong dan masa studi di bawah satu semester tidak ikut dirata-rata", () => {
      const [baris] = ringkasLulusan([lulus("S1", 8, 20261, null)]).per_jenjang;
      expect(baris).toMatchObject({ jumlah: 1, rerata_ipk: null, rerata_masa_studi: null, tepat_waktu: 0, terhitung: 0 });
   });

   test("tanpa lulusan", () => {
      expect(ringkasLulusan([])).toEqual({ jumlah: 0, per_jenjang: [] });
   });

   test("tahunan: semua semester satu tahun akademik digabung dan dibandingkan dengan tahun sebelumnya", () => {
      const jenjang = (nama: string) => ({ tingkat_pend: { jenjang: nama, keterangan: `Ket ${nama}` } });
      const hasil = ringkasLulusanTahunan(
         [
            lulus("S1", 8, 20221, 3, 20251),
            lulus("S1", 8, 20221, 4, 20252),
            lulus("S1", 8, 20211, 3.2, 20242),
            lulus("S1", 8, 20201, 2, 20232),
         ],
         [jenjang("S1"), jenjang("D3"), jenjang("S1")],
         20251,
      );
      expect(hasil.tahun).toBe("2025/2026");
      expect(hasil.jenjang.map(({ jenjang, nama }) => [jenjang, nama])).toEqual([
         ["D3", "Ket D3"],
         ["S1", "Ket S1"],
      ]);
      expect(hasil.jenjang[0]).toMatchObject({ tahun_ini: null, tahun_lalu: null });
      expect(hasil.jenjang[1].tahun_ini).toMatchObject({ jumlah: 2, rerata_ipk: 3.5, rerata_masa_studi: 7.5 });
      expect(hasil.jenjang[1].tahun_lalu).toMatchObject({ jumlah: 1, rerata_ipk: 3.2, rerata_masa_studi: 8 });
   });
});

describe("ringkasKehadiran", () => {
   const prodi = (id: string, hadir: number, tercatat: number, pertemuan: number) => ({
      id,
      nama: id,
      jenjang: "S1",
      hadir,
      tercatat,
      pertemuan,
   });
   const total = (hadir: number, tercatat: number, pertemuan: number) => ({
      id: null,
      nama: null,
      jenjang: null,
      hadir,
      tercatat,
      pertemuan,
   });

   test("total dari baris total, karena satu pertemuan bisa diikuti beberapa prodi; prodi terendah lebih dulu", () => {
      expect(ringkasKehadiran([prodi("B", 2, 2, 1), total(6, 8, 2), prodi("A", 4, 6, 2)])).toEqual({
         pertemuan: 2,
         hadir: 6,
         tercatat: 8,
         per_prodi: [
            { id: "A", nama: "S1 A", hadir: 4, tercatat: 6 },
            { id: "B", nama: "S1 B", hadir: 2, tercatat: 2 },
         ],
      });
   });

   test("tanpa presensi hanya ada baris total bernilai nol", () => {
      expect(ringkasKehadiran([total(0, 0, 0)])).toEqual({ pertemuan: 0, hadir: 0, tercatat: 0, per_prodi: [] });
   });
});

describe("ringkasPembelajaran", () => {
   const kelas = (id: string, prodi: string) => ({ id, program_studi: { id: prodi, nama: prodi, tingkat_pend: { jenjang: "S1" } } });
   const sesi = (id_kelas_kuliah: string, status_jadwal: string, jumlah: number) => ({
      id_kelas_kuliah,
      status_jadwal,
      _count: { _all: jumlah },
   });

   test("dimulai dan selesai dibanding seluruh sesi, prodi terendah lebih dulu", () => {
      const hasil = ringkasPembelajaran(
         [
            sesi("k1", "TERJADWAL", 10),
            sesi("k1", "SELESAI", 90),
            sesi("k2", "DIMULAI", 10),
            sesi("k2", "SELESAI", 50),
            sesi("k3", "TERJADWAL", 40),
         ],
         [kelas("k1", "A"), kelas("k2", "B"), kelas("k3", "B")],
      );

      expect(hasil).toEqual({
         terlaksana: 150,
         sesi: 200,
         per_prodi: [
            { id: "B", nama: "S1 B", terlaksana: 60, sesi: 100 },
            { id: "A", nama: "S1 A", terlaksana: 90, sesi: 100 },
         ],
      });
   });

   test("tanpa sesi", () => {
      expect(ringkasPembelajaran([], [])).toEqual({ terlaksana: 0, sesi: 0, per_prodi: [] });
   });
});

describe("ringkasMahasiswaPerProdi", () => {
   const prodi = (id: string) => ({ id, nama: id, tingkat_pend: { jenjang: "S1" } });
   const isi = (id_prodi: string, jumlah: number) => ({ id_prodi, _count: { _all: jumlah } });

   test("status digabung per prodi, terbanyak lebih dulu, prodi tanpa mahasiswa dilewati", () => {
      const hasil = ringkasMahasiswaPerProdi(
         [prodi("A"), prodi("B"), prodi("Kosong")],
         [
            { id_status: "A", prodi: [isi("A", 5), isi("B", 8)] },
            { id_status: "N", prodi: [isi("A", 2)] },
         ],
      );
      expect(hasil).toEqual([
         { id: "B", nama: "S1 B", total: 8, status: { A: 8 } },
         { id: "A", nama: "S1 A", total: 7, status: { A: 5, N: 2 } },
      ]);
   });
});

describe("urutkanPeminatProdi", () => {
   const pilihan = (id_program_studi: string, jumlah: number) => ({ id_program_studi, _count: { _all: jumlah } });
   const prodi = (id: string) => ({ id, nama: id, tingkat_pend: { jenjang: "S1" } });

   test("terbanyak lebih dulu, jumlah sama menurut nama, prodi tanpa peminat dilewati", () => {
      expect(urutkanPeminatProdi([pilihan("D", 5), pilihan("B", 5), pilihan("A", 9)], ["A", "B", "C", "D"].map(prodi))).toEqual([
         { id: "A", nama: "S1 – A", jumlah: 9 },
         { id: "B", nama: "S1 – B", jumlah: 5 },
         { id: "D", nama: "S1 – D", jumlah: 5 },
      ]);
   });
});
