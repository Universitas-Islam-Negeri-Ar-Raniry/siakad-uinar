import { expect, test } from "bun:test";
import type { InfoGrafikData, ProdiInfo } from "../../types";
import { dataGrafik, nadaPerbandingan, susunTabel, teksAsal } from "./susun";

const uuidProdi = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const uuidFakultas = (n: number) => `10000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const prodi = (n: number, fak: number, angka: Partial<ProdiInfo> = {}): ProdiInfo => ({
   id: uuidProdi(n),
   nama: `S1 P${n}`,
   id_fakultas: uuidFakultas(fak),
   fakultas: `F${fak}`,
   peminat: 0,
   pendaftar: 0,
   lulus: 0,
   daftar_ulang: 0,
   mahasiswa: 0,
   mahasiswa_lalu: 0,
   ...angka,
});
const NOL = { peminat: 0, pendaftar: 0, lulus: 0, daftar_ulang: 0, mahasiswa: 0 };

test("susunTabel: subtotal fakultas dan total universitas termasuk tanpa pilihan", () => {
   const data: InfoGrafikData = {
      pembanding: { id_periode: 20252, label: "2025/2026 Genap" },
      prodi: [
         prodi(1, 10, { peminat: 5, pendaftar: 4, mahasiswa_lalu: 7 }),
         prodi(2, 10, { peminat: 2 }),
         prodi(3, 20, { peminat: 1, lulus: 1 }),
      ],
      tanpa_pilihan: { ...NOL, peminat: 3 },
   };
   const hasil = susunTabel(data);
   expect(hasil.fakultas.map((f) => [f.id, f.angka.peminat, f.prodi.length])).toEqual([
      [uuidFakultas(10), 7, 2],
      [uuidFakultas(20), 1, 1],
   ]);
   expect(hasil.fakultas[0].angka.mahasiswa_lalu).toBe(7);
   expect(hasil.universitas).toEqual({ peminat: 11, pendaftar: 4, lulus: 1, daftar_ulang: 0, mahasiswa: 0, mahasiswa_lalu: 7 });
});

test("susunTabel: tanpa prodi → fakultas kosong, universitas = tanpa pilihan", () =>
   expect(susunTabel({ pembanding: { id_periode: 1, label: "x" }, prodi: [], tanpa_pilihan: NOL })).toEqual({
      universitas: { ...NOL, mahasiswa_lalu: 0 },
      fakultas: [],
   }));

test("nadaPerbandingan", () => {
   expect(nadaPerbandingan(null)).toBe("kosong");
   expect(nadaPerbandingan(99.9)).toBe("turun");
   expect(nadaPerbandingan(100)).toBe("naik");
});

test("dataGrafik: hanya pendaftar > 0, urut pendaftar turun lalu nama", () =>
   expect(
      dataGrafik([
         prodi(1, 1, { pendaftar: 2 }),
         prodi(2, 1),
         prodi(3, 1, { pendaftar: 5 }),
         prodi(4, 1, { pendaftar: 2, nama: "S1 A" }),
      ]).map((p) => p.id),
   ).toEqual([3, 4, 1].map(uuidProdi)));

test("teksAsal bernomor", () =>
   expect(
      teksAsal([
         { label: "KOTA BANDA ACEH", jumlah: 3 },
         { label: "Lain-lain", jumlah: 1 },
      ]),
   ).toEqual(["1. KOTA BANDA ACEH (3)", "2. Lain-lain (1)"]));
