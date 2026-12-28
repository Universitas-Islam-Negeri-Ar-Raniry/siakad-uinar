import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// Berkas ini sengaja tidak ditaruh di services/lib: layanan integrasi tidak boleh bisa membuka key.

const ALGORITMA = "aes-256-gcm";
const PANJANG_IV = 12;
const PANJANG_TAG = 16;

/** Kunci enkripsi dari KUNCI_ENKRIPSI_API (32 byte dalam base64), atau null bila belum diatur dengan benar. */
export function bacaKunciEnkripsi(): Buffer | null {
   const rahasia = Buffer.from(process.env.KUNCI_ENKRIPSI_API ?? "", "base64");

   return rahasia.length === 32 ? rahasia : null;
}

/** Awalan ikut diautentikasi, supaya isi satu baris tidak bisa dipindahkan ke baris lain. */
export function enkripsiKunci(kunci: string, awalan: string, rahasia: Buffer): string {
   const iv = randomBytes(PANJANG_IV);
   const sandi = createCipheriv(ALGORITMA, rahasia, iv).setAAD(Buffer.from(awalan));
   const isi = Buffer.concat([sandi.update(kunci, "utf8"), sandi.final()]);

   return Buffer.concat([iv, sandi.getAuthTag(), isi]).toString("base64");
}

/** Mengembalikan null bila isinya rusak atau dienkripsi dengan kunci lain. */
export function dekripsiKunci(terenkripsi: string, awalan: string, rahasia: Buffer): string | null {
   try {
      const data = Buffer.from(terenkripsi, "base64");
      const sandi = createDecipheriv(ALGORITMA, rahasia, data.subarray(0, PANJANG_IV), { authTagLength: PANJANG_TAG })
         .setAAD(Buffer.from(awalan))
         .setAuthTag(data.subarray(PANJANG_IV, PANJANG_IV + PANJANG_TAG));

      return Buffer.concat([sandi.update(data.subarray(PANJANG_IV + PANJANG_TAG)), sandi.final()]).toString("utf8");
   } catch {
      return null;
   }
}
