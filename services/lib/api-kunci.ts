import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const DAFTAR_IZIN = ["mahasiswa", "mahasiswa_rinci", "rekap", "referensi"] as const;

export type Izin = (typeof DAFTAR_IZIN)[number];

const POLA_KUNCI = /^siakad_([0-9a-f]{8})_[A-Za-z0-9_-]{43}$/;

/** SHA-256 tanpa salt cukup karena rahasianya acak 256 bit, bukan kata sandi buatan manusia. */
export function hashKunci(kunci: string): string {
   return createHash("sha256").update(kunci).digest("hex");
}

export function buatKunci(): { kunci: string; awalan: string; hash: string } {
   const awalan = randomBytes(4).toString("hex");
   const kunci = `siakad_${awalan}_${randomBytes(32).toString("base64url")}`;

   return { kunci, awalan, hash: hashKunci(kunci) };
}

export function bacaAwalan(kunci: unknown): string | null {
   return typeof kunci === "string" ? (POLA_KUNCI.exec(kunci)?.[1] ?? null) : null;
}

export function cocokkanHash(kunci: string, hash: string): boolean {
   const hitung = Buffer.from(hashKunci(kunci), "hex");
   const simpan = Buffer.from(hash, "hex");

   return hitung.length === simpan.length && timingSafeEqual(hitung, simpan);
}

export function kunciAktif(
   kunci: { dicabut_pada: Date | string | null; kedaluwarsa_pada: Date | string | null },
   sekarang: Date,
): boolean {
   if (kunci.dicabut_pada !== null) return false;

   // Tanpa tanggal kedaluwarsa berarti berlaku sampai dicabut.
   return kunci.kedaluwarsa_pada === null || new Date(kunci.kedaluwarsa_pada).getTime() > sekarang.getTime();
}
