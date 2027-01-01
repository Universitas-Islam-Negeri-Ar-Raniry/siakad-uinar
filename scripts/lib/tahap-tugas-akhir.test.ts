import { describe, expect, test } from "bun:test";
import { hitungKesejalanan, type Tahap } from "./tahap-tugas-akhir";

const TAHAP: Tahap[] = [
   { id: "a-proposal", id_aturan_tugas_akhir: "a", id_tahap_tugas_akhir: "proposal" },
   { id: "a-sidang", id_aturan_tugas_akhir: "a", id_tahap_tugas_akhir: "sidang" },
   { id: "b-proposal", id_aturan_tugas_akhir: "b", id_tahap_tugas_akhir: "proposal" },
   { id: "b-revisi", id_aturan_tugas_akhir: "b", id_tahap_tugas_akhir: "revisi" },
];

const baris = (id_aturan: string, id_tahap: string, kelompok = "AKTIF", jumlah = 1) => ({ id_aturan, id_tahap, kelompok, jumlah });

describe("hitungKesejalanan", () => {
   test("tahap milik aturan yang sama dihitung sejalan", () => {
      expect(hitungKesejalanan([baris("a", "a-sidang", "AKTIF", 5)], TAHAP)).toEqual({
         total: 5,
         tidakSejalan: 0,
         adaPadanan: 0,
         tanpaPadanan: 0,
         perKelompok: {},
      });
   });

   test("tahap dari aturan lain dipisah menurut ada tidaknya tahap yang sama di aturannya", () => {
      const hasil = hitungKesejalanan([baris("a", "b-proposal", "AKTIF", 2), baris("a", "b-revisi", "AKTIF", 3)], TAHAP);

      expect(hasil).toMatchObject({ total: 5, tidakSejalan: 5, adaPadanan: 2, tanpaPadanan: 3 });
   });

   test("kelompok hanya memuat yang tidak sejalan", () => {
      const data = [baris("a", "b-proposal", "AKTIF", 2), baris("b", "a-sidang", "SELESAI", 4), baris("a", "a-sidang", "TIDAK_AKTIF", 9)];

      expect(hitungKesejalanan(data, TAHAP).perKelompok).toEqual({ AKTIF: 2, SELESAI: 4 });
   });

   test("tahap yang tidak dikenal tidak diam-diam dianggap sejalan", () => {
      expect(() => hitungKesejalanan([baris("a", "hilang")], TAHAP)).toThrow("hilang");
   });

   test("tanpa data hasilnya nol", () => {
      expect(hitungKesejalanan([], TAHAP)).toMatchObject({ total: 0, tidakSejalan: 0 });
   });
});
