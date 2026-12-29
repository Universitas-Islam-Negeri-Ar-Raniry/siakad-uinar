import { describe, expect, test } from "bun:test";
import { pekanBerjalan, ringkasPekan, ringkasPerkuliahan } from "./hitung-perkuliahan";

const prodi = (id: string) => ({ id, nama: id, tingkat_pend: { jenjang: "S1" } });
const sesi = (id_kelas_kuliah: string, tanggal: string, status_jadwal: string, jumlah = 1) => ({
   id_kelas_kuliah,
   tanggal: `${tanggal}T00:00:00.000Z`,
   status_jadwal,
   _count: { _all: jumlah },
});
const kosong = { sesi: [], kelas: [], materi: [], presensi: [] };

describe("ringkasPerkuliahan", () => {
   const data = {
      kelas: [
         { id: "k1", id_program_studi: "A" },
         { id: "k2", id_program_studi: "A" },
         { id: "k3", id_program_studi: "B" },
      ],
      sesi: [
         sesi("k1", "2026-02-23", "SELESAI", 3),
         sesi("k1", "2026-03-02", "TERJADWAL", 1),
         sesi("k2", "2026-02-24", "TERJADWAL", 4),
         sesi("k3", "2026-02-25", "DIMULAI", 2),
      ],
      materi: [
         { id_kelas_kuliah: "k1", _count: { _all: 2 } },
         { id_kelas_kuliah: "k3", _count: { _all: 2 } },
      ],
      presensi: [
         { id_program_studi: "A", sesi: 2, hadir: 45, tercatat: 50 },
         { id_program_studi: "B", sesi: 1, hadir: 10, tercatat: 50 },
      ],
   };
   const hasil = ringkasPerkuliahan([prodi("A"), prodi("B"), prodi("Kosong")], data);

   test("kelas terlaksana bila minimal satu sesinya dimulai atau selesai", () => {
      expect(hasil.ringkasan.kelas).toEqual({ nilai: 2, total: 3 });
      expect(hasil.ringkasan.pembelajaran).toEqual({ nilai: 5, total: 10 });
   });

   test("materi dan presensi dibagi seluruh sesi aktif, kehadiran dibagi presensi yang tercatat", () => {
      expect(hasil.ringkasan.materi).toEqual({ nilai: 4, total: 10 });
      expect(hasil.ringkasan.presensi_mahasiswa).toEqual({ nilai: 3, total: 10 });
      expect(hasil.ringkasan.kehadiran).toEqual({ nilai: 55, total: 100 });
   });

   test("presensi dosen belum tercatat, jadi null dan tidak ikut dalam skor", () => {
      expect(hasil.ringkasan.presensi_dosen).toBeNull();
      // A: kelas 50, pembelajaran 37,5, materi 25, presensi 25, kehadiran 90.
      expect(hasil.per_prodi.find(({ id }) => id === "A")?.skor).toBe(45.5);
   });

   test("diurutkan dari skor tertinggi, prodi tanpa sesi dilewati", () => {
      expect(hasil.per_prodi.map(({ id, nama }) => [id, nama])).toEqual([
         ["B", "S1 B"],
         ["A", "S1 A"],
      ]);
   });

   test("tanpa presensi, kehadiran dihitung nol dalam skor", () => {
      const tanpaPresensi = ringkasPerkuliahan([prodi("B")], { ...data, presensi: [] });
      expect(tanpaPresensi.per_prodi[0].skor).toBe(60);
   });

   test("tanpa sesi semua indikator nol", () => {
      expect(ringkasPerkuliahan([prodi("A")], kosong)).toMatchObject({ ringkasan: { kelas: { nilai: 0, total: 0 } }, per_prodi: [] });
   });
});

describe("pekan perkuliahan", () => {
   const daftar = [
      sesi("k1", "2026-02-25", "SELESAI"),
      sesi("k2", "2026-03-01", "TERJADWAL"),
      sesi("k1", "2026-03-02", "SELESAI"),
      sesi("k1", "2026-03-04", "SELESAI"),
      sesi("k2", "2026-03-16", "TERJADWAL"),
   ];

   test("pekan dimulai hari Senin dari sesi paling awal", () => {
      expect(pekanBerjalan(daftar, "2026-02-22")).toBe(0);
      expect(pekanBerjalan(daftar, "2026-03-01")).toBe(1);
      expect(pekanBerjalan(daftar, "2026-03-02")).toBe(2);
      expect(pekanBerjalan(daftar, "2026-12-29")).toBe(18);
      expect(pekanBerjalan([], "2026-12-29")).toBe(0);
   });

   test("satu kelas dihitung sekali per pekan; pekan kosong bernilai nol", () => {
      const hasil = ringkasPekan([...daftar, sesi("k9", "2027-02-01", "SELESAI")]);
      expect(hasil).toHaveLength(18);
      expect(hasil.slice(0, 4)).toEqual([
         { pekan: 1, nilai: 1, total: 2 },
         { pekan: 2, nilai: 1, total: 1 },
         { pekan: 3, nilai: 0, total: 0 },
         { pekan: 4, nilai: 0, total: 1 },
      ]);
   });
});
