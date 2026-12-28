import { expect, test } from "bun:test";
import { alasanTolakUbahKhususKlaim, alasanTolakSeleksi, cocokKlaim, normalNamaIbu, normalNomorUjian, PESAN_KLAIM_GAGAL, putusanBarisKlaim, putusanKlaim } from "./aturan";

test("normalNamaIbu", () => {
   expect(normalNamaIbu("  Siti  Aminah, ")).toBe("SITI AMINAH");
   expect(normalNamaIbu("Nur'aini")).toBe("NURAINI");
});

test("cocokKlaim", () => {
   const baris = { nomor_ujian: "0012345", tanggal_lahir: "2007-05-01", nama_ibu_normal: "SITI AMINAH" };
   expect(cocokKlaim(baris, { nomor_ujian: " 0012345 ", tanggal_lahir: "2007-05-01", nama_ibu: "siti aminah" })).toBe(true);
   expect(cocokKlaim(baris, { nomor_ujian: "12345", tanggal_lahir: "2007-05-01", nama_ibu: "siti aminah" })).toBe(true);
   expect(cocokKlaim(baris, { nomor_ujian: "12346", tanggal_lahir: "2007-05-01", nama_ibu: "siti aminah" })).toBe(false);
   expect(cocokKlaim(baris, { nomor_ujian: "0012345", tanggal_lahir: "2007-05-02", nama_ibu: "siti aminah" })).toBe(false);
   expect(cocokKlaim(baris, { nomor_ujian: "0012345", tanggal_lahir: "2007-05-01", nama_ibu: "siti" })).toBe(false);
});

test("PESAN_KLAIM_GAGAL", () => {
   expect(PESAN_KLAIM_GAGAL).toBe("Data tidak ditemukan. Periksa kembali isian Anda atau hubungi panitia PMB.");
});

test("normalNomorUjian", () => {
   expect(normalNomorUjian(" 0012345 ")).toBe("12345");
   expect(normalNomorUjian("000")).toBe("0");
   expect(normalNomorUjian("0")).toBe("0");
   expect(normalNomorUjian("12345")).toBe("12345");
   expect(normalNomorUjian(" 00AB12 ")).toBe("00AB12");
});

test("putusanBarisKlaim", () => {
   expect(putusanBarisKlaim({ id_pendaftar: null }, null, "a")).toBe("BEBAS");
   expect(putusanBarisKlaim({ id_pendaftar: "p" }, { id_auth_user: "a" }, "a")).toBe("DIKLAIM_AKUN_INI");
   expect(putusanBarisKlaim({ id_pendaftar: "p" }, { id_auth_user: "b" }, "a")).toBe("DIKLAIM_AKUN_LAIN");
   expect(putusanBarisKlaim({ id_pendaftar: "p" }, null, "a")).toBe("DIKLAIM_AKUN_LAIN");
   expect(putusanBarisKlaim({ id_pendaftar: "p" }, { id_auth_user: null }, "a")).toBe("DIKLAIM_AKUN_LAIN");
});

test("putusanKlaim", () => {
   const punya = { id: "x" };
   expect(putusanKlaim({ baris: { id_pendaftar: "p" }, pemilik: { id_auth_user: "a" }, id_akun: "a", pendaftaran_akun_di_periode: punya })).toEqual({ aksi: "SUDAH_DIKLAIM", id: "p" });
   expect(putusanKlaim({ baris: { id_pendaftar: "p" }, pemilik: { id_auth_user: "b" }, id_akun: "a", pendaftaran_akun_di_periode: punya })).toEqual({ aksi: "TIDAK_DITEMUKAN" });
   expect(putusanKlaim({ baris: { id_pendaftar: "p" }, pemilik: { id_auth_user: "b" }, id_akun: "a", pendaftaran_akun_di_periode: null })).toEqual({ aksi: "TIDAK_DITEMUKAN" });
   expect(putusanKlaim({ baris: { id_pendaftar: null }, pemilik: null, id_akun: "a", pendaftaran_akun_di_periode: punya })).toEqual({ aksi: "TIDAK_DITEMUKAN" });
   expect(putusanKlaim({ baris: { id_pendaftar: null }, pemilik: null, id_akun: "a", pendaftaran_akun_di_periode: null })).toEqual({ aksi: "LANJUT" });
});

test("alasanTolakSeleksi", () => {
   expect(alasanTolakSeleksi({ khusus_klaim: "IYA" })).toBe("Periode khusus klaim tidak memakai seleksi.");
   expect(alasanTolakSeleksi({ khusus_klaim: "TIDAK" })).toBeNull();
   expect(alasanTolakSeleksi({ khusus_klaim: null })).toBeNull();
});

test("alasanTolakUbahKhususKlaim", () => {
   const pesan = "Status khusus klaim tidak bisa diubah karena periode sudah memiliki pendaftar.";
   const pesanImpor = "Status khusus klaim tidak bisa diubah karena periode sudah memiliki data peserta lulus nasional.";
   const n = 0;
   expect(alasanTolakUbahKhususKlaim({ lama: "IYA", baru: undefined, jumlahPendaftar: 5, jumlahPesertaNasional: n })).toBeNull();
   expect(alasanTolakUbahKhususKlaim({ lama: "IYA", baru: "IYA", jumlahPendaftar: 5, jumlahPesertaNasional: 3 })).toBeNull();
   expect(alasanTolakUbahKhususKlaim({ lama: "IYA", baru: "TIDAK", jumlahPendaftar: 5, jumlahPesertaNasional: n })).toBe(pesan);
   expect(alasanTolakUbahKhususKlaim({ lama: "IYA", baru: "TIDAK", jumlahPendaftar: 0, jumlahPesertaNasional: n })).toBeNull();
   expect(alasanTolakUbahKhususKlaim({ lama: "IYA", baru: "TIDAK", jumlahPendaftar: 0, jumlahPesertaNasional: 3 })).toBe(pesanImpor);
});
