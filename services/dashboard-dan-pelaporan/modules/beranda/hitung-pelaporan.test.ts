import { describe, expect, test } from "bun:test";
import { ringkasPelaporan } from "./hitung-pelaporan";

const prodi = (id: string, jenjang: string, nama_singkat: string, id_prodi_feeder: string | null = `f-${id}`) => ({
   id,
   nama: `Prodi ${id}`,
   nama_singkat,
   id_prodi_feeder,
   tingkat_pend: { jenjang },
});
const akm = (id_prodi: string, jumlah: number) => ({ id_prodi, _count: { _all: jumlah } });

describe("ringkasPelaporan", () => {
   const data = {
      prodi: [prodi("a", "S2", "S2PAI"), prodi("b", "S1", "TI"), prodi("c", "S1", "FA"), prodi("d", "S1", "DPA", null)],
      akm: [akm("a", 100), akm("b", 50), akm("d", 5)],
   };

   test("menjumlahkan AKM dan melewati prodi tanpa AKM", () => {
      const hasil = ringkasPelaporan(
         data,
         new Map([
            ["f-a", 99],
            ["f-b", 0],
            ["f-c", 0],
         ]),
      );

      expect(hasil.ringkasan).toEqual({ siakad: 155, feeder: 99 });
      expect(hasil.per_prodi).toEqual([
         { id: "d", kode: "S1 - DPA", nama: "S1 Prodi d", siakad: 5, feeder: null },
         { id: "b", kode: "S1 - TI", nama: "S1 Prodi b", siakad: 50, feeder: 0 },
         { id: "a", kode: "S2 - PAI", nama: "S2 Prodi a", siakad: 100, feeder: 99 },
      ]);
   });

   test("prodi yang hanya ada di Feeder tetap dicantumkan", () => {
      expect(ringkasPelaporan({ prodi: data.prodi, akm: [] }, new Map([["f-c", 3]])).per_prodi).toEqual([
         { id: "c", kode: "S1 - FA", nama: "S1 Prodi c", siakad: 0, feeder: 3 },
      ]);
   });

   test("tanpa jawaban Feeder, AKM Siakad tetap ada", () => {
      const hasil = ringkasPelaporan(data, null);
      expect(hasil.ringkasan).toEqual({ siakad: 155, feeder: null });
      expect(hasil.per_prodi.every(({ feeder }) => feeder === null)).toBe(true);
   });
});
