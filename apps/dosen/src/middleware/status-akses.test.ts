import { expect, test } from "bun:test";
import { statusAkses } from "./status-akses";

test("menunggu selama profil dimuat", () => {
   expect(statusAkses({ isLoading: true })).toBe("memuat");
});

test("hanya peran dosen yang diizinkan", () => {
   expect(statusAkses({ isLoading: false, role: "dosen" })).toBe("diizinkan");
   expect(statusAkses({ isLoading: false, role: "mahasiswa" })).toBe("ditolak");
   expect(statusAkses({ isLoading: false, role: "super_admin" })).toBe("ditolak");
});

test("akun tanpa profil atau ditolak layanan tidak diizinkan", () => {
   expect(statusAkses({ isLoading: false })).toBe("ditolak");
   expect(statusAkses({ isLoading: false, error: { status: 403 } })).toBe("ditolak");
});

test("gangguan layanan bukan penolakan dan tidak meloloskan", () => {
   expect(statusAkses({ isLoading: false, error: { status: 500 } })).toBe("gagal");
   expect(statusAkses({ isLoading: false, error: new TypeError("Failed to fetch") })).toBe("gagal");
});
