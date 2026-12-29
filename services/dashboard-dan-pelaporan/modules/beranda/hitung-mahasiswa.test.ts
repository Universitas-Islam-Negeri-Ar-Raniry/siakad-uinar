import { describe, expect, test } from "bun:test";
import { kodeProdi, periodeSebelumnya, ringkasMahasiswa, ringkasMutasi, ringkasPrestasi, semesterMahasiswa } from "./hitung-mahasiswa";

const S1 = { id: "s1", nama: "Ilmu Hukum", nama_singkat: "IH", tingkat_pend: { jenjang: "S1", max_studi: 14 } };
const S2 = { id: "s2", nama: "Ekonomi Syariah", nama_singkat: "ES", tingkat_pend: { jenjang: "S2", max_studi: 8 } };

const akm = (id_prodi: string, status: string, ips: number | null, ipk: number | null, masuk = 20241) => ({
   id_status_mahasiswa: status,
   ips,
   ipk,
   riwayat_pendidikan: { id_prodi, id_periode_masuk: masuk },
});
const tanpa = (id_prodi: string, jumlah: number, masuk = 20241) => ({ id_prodi, id_periode_masuk: masuk, _count: { _all: jumlah } });
const kosong = { akm: [], tanpaStatus: [], lulus: [] };

describe("periodeSebelumnya", () => {
   test("semester reguler sebelumnya, semester pendek dilewati", () => {
      expect(periodeSebelumnya(20261)).toBe(20252);
      expect(periodeSebelumnya(20252)).toBe(20251);
      expect(periodeSebelumnya(20253)).toBe(20252);
   });
});

describe("semesterMahasiswa", () => {
   test("semester masuk ikut dihitung dan semester pendek tidak menambah semester", () => {
      expect(semesterMahasiswa(20191, 20252)).toBe(14);
      expect(semesterMahasiswa(20191, 20253)).toBe(14);
      expect(semesterMahasiswa(20191, 20261)).toBe(15);
   });
});

describe("kodeProdi", () => {
   test("jenjang tidak ditulis dua kali", () => {
      expect(kodeProdi(S1)).toBe("S1 - IH");
      expect(kodeProdi({ nama_singkat: "S2PAI", tingkat_pend: { jenjang: "S2" } })).toBe("S2 - PAI");
   });
});

describe("ringkasMahasiswa", () => {
   test("rerata IPK dan IPS dibagi seluruh mahasiswa yang memiliki AKM", () => {
      const contoh = ringkasMahasiswa(
         [S1],
         { ...kosong, akm: [akm("s1", "A", 3.6, 3.5), akm("s1", "A", 3.4, 3.2), akm("s1", "A", 3.2, 3.05)] },
         20252,
      );
      expect(contoh.ipk).toBe(3.25);
      expect(contoh.ips).toBe(3.4);

      const denganNol = ringkasMahasiswa([S1], { ...kosong, akm: [akm("s1", "A", 3, 3), akm("s1", "N", 0, null)] }, 20252);
      expect(denganNol.ipk).toBe(1.5);
      expect(denganNol.ips).toBe(1.5);
   });

   test("rerata tepat di tengah dibulatkan ke atas", () => {
      const nilai = [2.9, 3.45, 3.2, 3.15];
      const hasil = ringkasMahasiswa([S1], { ...kosong, akm: nilai.map((ipk) => akm("s1", "A", 0, ipk)) }, 20252);
      expect(hasil.ipk).toBe(3.18);
   });

   test("tanpa AKM reratanya null, bukan nol", () => {
      const hasil = ringkasMahasiswa([S1], { ...kosong, tanpaStatus: [tanpa("s1", 2)] }, 20252);
      expect(hasil.ipk).toBeNull();
      expect(hasil.per_prodi[0].ipk).toBeNull();
   });

   test("melebihi batas studi dihitung menurut jenjang, dengan maupun tanpa AKM", () => {
      const hasil = ringkasMahasiswa(
         [S1, S2],
         {
            akm: [akm("s1", "A", 3, 3, 20191), akm("s1", "A", 3, 3, 20182), akm("s2", "A", 3, 3, 20221), akm("s2", "A", 3, 3, 20212)],
            tanpaStatus: [tanpa("s1", 4, 20181), tanpa("s1", 5, 20241)],
            lulus: [],
         },
         20252,
      );
      expect(hasil.melebihi_batas).toBe(6);
      expect(hasil.per_prodi.map(({ id, melebihi_batas }) => [id, melebihi_batas])).toEqual([
         ["s1", 5],
         ["s2", 1],
      ]);
   });

   test("jumlah = aktif + tanpa status; status lain dan lulus dirinci terpisah", () => {
      const hasil = ringkasMahasiswa(
         [S1, S2],
         {
            akm: [akm("s1", "A", 3, 3), akm("s1", "A", 3, 3), akm("s1", "C", 0, 3)],
            tanpaStatus: [tanpa("s1", 1), tanpa("s1", 1, 20251)],
            lulus: [{ id_prodi: "s1", _count: { _all: 7 } }],
         },
         20252,
      );
      expect(hasil.per_prodi).toEqual([
         {
            id: "s1",
            nama: "S1 Ilmu Hukum",
            jumlah: 4,
            status: { A: 2, C: 1 },
            tanpa_status: 2,
            lulus: 7,
            ips: 2,
            ipk: 3,
            melebihi_batas: 0,
         },
      ]);
   });
});

describe("ringkasMutasi", () => {
   test("dijumlahkan per prodi dan status keluar, jenis tanpa data tidak dicantumkan", () => {
      const keluar = (id_jenis_keluar: string, id_prodi: string) => ({ id_jenis_keluar, riwayat_pendidikan: { id_prodi } });
      const hasil = ringkasMutasi(
         [S1, S2],
         [
            { id: "2", nama: "Mutasi" },
            { id: "4", nama: "Mengajukan Pengunduran Diri" },
            { id: "5", nama: "Putus Studi" },
         ],
         [keluar("4", "s2"), keluar("2", "s1"), keluar("2", "s1"), keluar("4", "s1")],
      );
      expect(hasil.jenis.map(({ id, jumlah }) => [id, jumlah])).toEqual([
         ["2", 2],
         ["4", 2],
      ]);
      expect(hasil.per_prodi).toEqual([
         { id: "s1", nama: "S1 Ilmu Hukum", kode: "S1 - IH", total: 3, jumlah: { "2": 2, "4": 1 } },
         { id: "s2", nama: "S2 Ekonomi Syariah", kode: "S2 - ES", total: 1, jumlah: { "4": 1 } },
      ]);
   });
});

describe("ringkasPrestasi", () => {
   test("total prestasi per tingkat dan jumlah mahasiswa tanpa hitung ganda", () => {
      const prestasi = (id_riwayat_pendidikan: string, id_tingkat_prestasi: number) => ({
         id_riwayat_pendidikan,
         id_tingkat_prestasi,
         riwayat_pendidikan: { id_prodi: "s1" },
      });
      const hasil = ringkasPrestasi(
         [S1, S2],
         [prestasi("a", 3), prestasi("a", 3), prestasi("b", 3), prestasi("b", 4), prestasi("c", 4), prestasi("c", 6)],
      );
      expect(hasil).toEqual([{ id: "s1", nama: "S1 Ilmu Hukum", mahasiswa: 3, total: 6, tingkat: { "3": 3, "4": 2, "6": 1 } }]);
   });
});
