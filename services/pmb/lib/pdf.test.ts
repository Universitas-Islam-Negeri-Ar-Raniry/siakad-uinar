import { describe, expect, test } from "bun:test";
import { buatPdf, gambarAtauKosong, kopPdf } from "./pdf";

test("buatPdf menghasilkan PDF", async () => {
   const buf = await buatPdf({ content: [kopPdf("Kartu Peserta", ["Periode X"])] });
   expect(buf.subarray(0, 4).toString()).toBe("%PDF");
});

test("gambarAtauKosong tanpa foto", () => expect(JSON.stringify(gambarAtauKosong(null, 80, 100))).toContain("Foto tidak tersedia"));

import sharp from "sharp";
import { perkecilFoto } from "./pdf";

describe("perkecilFoto", () => {
   test("foto besar diperkecil jadi JPEG maksimal 300x400", async () => {
      const besar = await sharp({ create: { width: 3000, height: 4000, channels: 3, background: "#88aacc" } }).png().toBuffer();
      const kecil = await perkecilFoto(besar);
      expect(kecil).not.toBeNull();
      const meta = await sharp(kecil!).metadata();
      expect(meta.format).toBe("jpeg");
      expect(meta.width).toBeLessThanOrEqual(300);
      expect(meta.height).toBeLessThanOrEqual(400);
      expect(kecil!.length).toBeLessThan(besar.length);
   });
   test("bytes bukan gambar → null (PDF tetap terbit dengan kotak kosong)", async () => {
      expect(await perkecilFoto(Buffer.from("bukan gambar"))).toBeNull();
   });
});
