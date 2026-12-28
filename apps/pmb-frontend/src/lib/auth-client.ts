import { createAuthClient } from "better-auth/react";
import { API_URL } from "@/lib/env";

/**
 * Akun calon mahasiswa, dilayani Better Auth di services/pmb pada /api/auth. Path ditulis di baseURL karena Better Auth
 * mengabaikan basePath bila baseURL sudah berpath (mis. API_URL `https://host/api/pmb`).
 */
export const authClient = createAuthClient({
   baseURL: `${(API_URL || window.location.origin).replace(/\/+$/, "")}/api/auth`,
   fetchOptions: { credentials: "include" },
});

export const { useSession, signOut } = authClient;

/** Tujuan setelah login; hanya path internal agar ?redirect= tidak bisa dipakai untuk open redirect. */
export function amanRedirect(value: string | null, fallback = "/daftar"): string {
   if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
   return value;
}

/** URL absolut di portal ini, untuk callbackURL/redirectTo yang dikirim ke server. */
export const urlPortal = (path: string) => new URL(path, window.location.origin).toString();

const PESAN_ERROR: Record<string, string> = {
   INVALID_EMAIL_OR_PASSWORD: "Email atau kata sandi salah.",
   EMAIL_NOT_VERIFIED: "Email belum diverifikasi. Kami sudah mengirim ulang tautan verifikasi ke email Anda.",
   USER_ALREADY_EXISTS: "Email ini sudah terdaftar. Silakan masuk atau atur ulang kata sandi.",
   USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Email ini sudah terdaftar. Silakan masuk atau atur ulang kata sandi.",
   INVALID_EMAIL: "Format email tidak valid.",
   PASSWORD_TOO_SHORT: "Kata sandi minimal 8 karakter.",
   PASSWORD_TOO_LONG: "Kata sandi maksimal 128 karakter.",
   INVALID_TOKEN: "Tautan tidak valid atau sudah dipakai.",
   TOKEN_EXPIRED: "Tautan sudah kedaluwarsa. Silakan minta tautan baru.",
   PROVIDER_NOT_FOUND: "Masuk dengan Google belum tersedia.",
};

export function pesanErrorAuth(error: { code?: string; status?: number; message?: string } | null | undefined): string {
   if (!error) return "Terjadi kesalahan. Coba lagi.";
   if (error.status === 429) return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
   return (error.code && PESAN_ERROR[error.code.toUpperCase()]) || "Terjadi kesalahan. Coba lagi.";
}
