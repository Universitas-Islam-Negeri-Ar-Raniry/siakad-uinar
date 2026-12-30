import { describe, expect, test } from "bun:test";
import { persenBulat, statusKuota, susunBusur } from "./utils";

test("statusKuota", () => {
   const status = (kuota: number | null, daftar_ulang: number) => statusKuota({ kuota, daftar_ulang });
   expect([status(null, 5), status(20, 20), status(20, 19), status(20, 21), status(0, 1)]).toEqual([
      "belum_ada",
      "memenuhi",
      "kurang",
      "melebihi",
      "melebihi",
   ]);
});

test("persenBulat tidak membulatkan ke 0% atau 100% yang menyesatkan", () => {
   expect([
      persenBulat(0, 0),
      persenBulat(0, 5),
      persenBulat(1, 1000),
      persenBulat(999, 1000),
      persenBulat(5, 5),
      persenBulat(97, 100),
   ]).toEqual(["0%", "0%", "<1%", ">99%", "100%", "97%"]);
});

describe("susunBusur", () => {
   const irisan = (jumlah: number) => ({ jumlah });

   test("tengah irisan terbesar berada di titik pusat", () => {
      const [besar, kecil] = susunBusur([irisan(97), irisan(3)], 50);
      expect(besar.mulai).toBeCloseTo(1.5);
      expect(kecil.mulai).toBeCloseTo(98.5);
   });
   test("irisan kosong dilewati", () => {
      expect(susunBusur([irisan(0), irisan(4)], 50)).toEqual([{ jumlah: 4, mulai: 0, panjang: 100 }]);
      expect(susunBusur([irisan(0)], 50)).toEqual([]);
   });
});
