import { expect, test } from "bun:test";
import { statusUbahPendaftar, tolakAktivasiUlang } from "./aturan";

test("body tanpa finalisasi_data/aktif mempertahankan nilai tersimpan", () => {
   expect(statusUbahPendaftar({}, { finalisasi_data: "IYA", aktif: "TIDAK" })).toEqual({ finalisasi_data: "IYA", aktif: "TIDAK" });
});

test("nilai di body dipakai bila dikirim", () => {
   expect(statusUbahPendaftar({ finalisasi_data: "TIDAK", aktif: "IYA" }, { finalisasi_data: "IYA", aktif: "TIDAK" })).toEqual({ finalisasi_data: "TIDAK", aktif: "IYA" });
});

test("konflikAkunPeriode", async () => {
   const { konflikAkunPeriode } = await import("./aturan");
   expect(konflikAkunPeriode({ target: ["id_auth_user", "id_periode_pendaftaran"] })).toBe(true);
   expect(konflikAkunPeriode({ driverAdapterError: { cause: { constraint: { index: "pendaftar_auth_user_periode_unique" } } } })).toBe(true);
   expect(konflikAkunPeriode({ target: ["id_periode_pendaftaran", "kode_pendaftar"] })).toBe(false);
   expect(konflikAkunPeriode(undefined)).toBe(false);
});

test("tolakAktivasiUlang: NIM batal tidak bisa diaktifkan kembali", () => {
   const pesan = "Pendaftar dengan NIM yang dibatalkan tidak dapat diaktifkan kembali.";
   expect(tolakAktivasiUlang({ aktifBaru: "IYA", aktifLama: "TIDAK", nimDibatalkan: true })).toBe(pesan);
   expect(tolakAktivasiUlang({ aktifBaru: "IYA", aktifLama: "TIDAK", nimDibatalkan: false })).toBeNull();
   expect(tolakAktivasiUlang({ aktifBaru: "IYA", aktifLama: "IYA", nimDibatalkan: true })).toBeNull();
   expect(tolakAktivasiUlang({ aktifBaru: "TIDAK", aktifLama: "TIDAK", nimDibatalkan: true })).toBeNull();
});
