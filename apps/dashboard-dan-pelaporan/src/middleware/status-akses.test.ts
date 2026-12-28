import { expect, test } from "bun:test";
import { statusAkses } from "./status-akses";

test("menunggu selama profil dimuat", () => {
   expect(statusAkses({ isLoading: true })).toBe("memuat");
});

test("hanya modul dashboard yang diizinkan", () => {
   expect(statusAkses({ isLoading: false, moduleSlugs: ["akademik", "dashboard-dan-pelaporan"] })).toBe("diizinkan");
   expect(statusAkses({ isLoading: false, moduleSlugs: ["akademik", "administrasi"] })).toBe("ditolak");
});

test("akun tanpa profil atau ditolak service tidak diizinkan", () => {
   expect(statusAkses({ isLoading: false })).toBe("ditolak");
   expect(statusAkses({ isLoading: false, error: { status: 403 } })).toBe("ditolak");
});

test("gangguan service bukan penolakan dan tidak meloloskan", () => {
   expect(statusAkses({ isLoading: false, error: { status: 500 } })).toBe("gagal");
   expect(statusAkses({ isLoading: false, error: new TypeError("Failed to fetch") })).toBe("gagal");
});
