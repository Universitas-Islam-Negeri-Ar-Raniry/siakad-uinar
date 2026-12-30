import { describe, expect, test } from "bun:test";
import { ringkasAsal, ringkasJenjang, ringkasKuota, ringkasPembayaran, ringkasPeriodePendaftaran, ringkasProdi } from "./hitung-penerimaan";

const prodi = (id: string, jenjang = "S1") => ({ id, nama: `Prodi ${id}`, tingkat_pend: { jenjang } });
const hitung = (jumlah: number) => ({ _count: { _all: jumlah } });

describe("ringkasKuota", () => {
   const kuota = [
      { id: "a1", id_program_studi: "A", kuota: 10 },
      { id: "a2", id_program_studi: "A", kuota: null },
      { id: "a3", id_program_studi: "A", kuota: "5" },
      { id: "b1", id_program_studi: "B", kuota: null },
      { id: "c1", id_program_studi: "C", kuota: 0 },
   ];
   const hasil = ringkasKuota([prodi("C"), prodi("A"), prodi("B"), prodi("X")], kuota, [
      { id_program_studi_pendaftaran: "a1", ...hitung(2) },
      { id_program_studi_pendaftaran: "a2", ...hitung(1) },
   ]);

   test("menjumlahkan kuota dan daftar ulang di semua jalur", () => {
      expect(hasil[0]).toEqual({ id: "A", nama: "S1 Prodi A", kuota: 15, daftar_ulang: 3 });
   });
   test("kuota yang belum diatur null, kuota nol tetap nol", () => {
      expect(hasil.slice(1).map(({ id, kuota }) => [id, kuota])).toEqual([
         ["B", null],
         ["C", 0],
      ]);
   });
   test("prodi yang tidak dibuka dilewati", () => expect(hasil.some(({ id }) => id === "X")).toBe(false));
});

test("ringkasPeriodePendaftaran menggabungkan gelombang dengan jalur yang sama", () => {
   const periode = (id: string, jalur: number, sistem: string) => ({
      id,
      jalur_pendaftaran: { id: jalur, nama: `Jalur ${jalur}` },
      sistem_kuliah: { id: sistem, nama: sistem },
   });
   const hasil = ringkasPeriodePendaftaran(
      [periode("p1", 1, "Reguler"), periode("p2", 2, "Reguler"), periode("p3", 2, "Reguler"), periode("p4", 3, "Paralel")],
      [
         { id_periode_pendaftaran: "p1", ...hitung(4) },
         { id_periode_pendaftaran: "p2", ...hitung(3) },
         { id_periode_pendaftaran: "p3", ...hitung(2) },
      ],
   );
   expect(hasil.jalur.map(({ nama, jumlah }) => [nama, jumlah])).toEqual([
      ["Jalur 2", 5],
      ["Jalur 1", 4],
      ["Jalur 3", 0],
   ]);
   expect(hasil.sistem_kuliah).toEqual([{ id: "Reguler", nama: "Reguler", jumlah: 9 }]);
});

test("ringkasProdi mengurutkan dari peminat terbanyak", () => {
   const pilihan = [
      { id_program_studi: "A", ...hitung(2) },
      { id_program_studi: "B", ...hitung(7) },
   ];
   expect(ringkasProdi([prodi("A"), prodi("B"), prodi("C")], pilihan).map(({ id, jumlah }) => [id, jumlah])).toEqual([
      ["B", 7],
      ["A", 2],
   ]);
});

test("ringkasJenjang memakai urutan tetap dan mencantumkan jenjang tanpa peminat", () => {
   const daftar = [prodi("A", "S3"), prodi("B", "S2"), prodi("C"), prodi("D"), prodi("E", "Sp")];
   const pilihan = [
      { id_program_studi: "B", ...hitung(9) },
      { id_program_studi: "C", ...hitung(1) },
      { id_program_studi: "D", ...hitung(2) },
   ];
   expect(ringkasJenjang(daftar, pilihan).map(({ nama, jumlah }) => [nama, jumlah])).toEqual([
      ["S1 – Strata 1", 3],
      ["S2 – Strata 2", 9],
      ["S3 – Strata 3", 0],
      ["Sp", 0],
   ]);
});

test("ringkasAsal", () => {
   const pidie = { id: "K1", nama: "Kab. Pidie" };
   const hasil = ringkasAsal(
      {
         perSekolah: [
            { id_sekolah: "s1", id_all_pt: null, ...hitung(3) },
            { id_sekolah: null, id_all_pt: "u1", ...hitung(4) },
            { id_sekolah: null, id_all_pt: null, ...hitung(1) },
         ],
         perWilayah: [
            { id_wilayah: "K1", ...hitung(2) },
            { id_wilayah: "C1", ...hitung(5) },
            { id_wilayah: "P1", ...hitung(1) },
         ],
         sekolah: [{ id: "s1", nama: "MAN 1" }],
         perguruanTinggi: [{ id: "u1", nama: "Universitas A" }],
         wilayah: [
            { ...pidie, id_level_wilayah: 2, wilayah: { id: "P1", nama: "Prov. Aceh" } },
            { id: "C1", nama: "Kec. Sigli", id_level_wilayah: "3", wilayah: pidie },
            { id: "P1", nama: "Prov. Aceh", id_level_wilayah: 1, wilayah: null },
         ],
      },
      10,
   );
   expect(hasil.asal_sekolah.map(({ nama, jumlah }) => [nama, jumlah])).toEqual([
      ["Universitas A", 4],
      ["MAN 1", 3],
   ]);
   expect(hasil.tanpa_sekolah).toBe(3);
   expect(hasil.wilayah.map(({ nama, jumlah }) => [nama, jumlah])).toEqual([
      ["Kab. Pidie", 7],
      ["Prov. Aceh", 1],
   ]);
   expect(hasil.tanpa_wilayah).toBe(2);
});

test("ringkasPembayaran", () => {
   expect(ringkasPembayaran({ memiliki: 14, belumLunas: 3 }, 17)).toEqual({ lunas: 11, belum_lunas: 3, tanpa_tagihan: 3 });
});
