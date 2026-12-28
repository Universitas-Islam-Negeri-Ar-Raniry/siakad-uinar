import { expect, test } from "bun:test";
import { alasanBelumBayar, alasanTolakAksiJalur, butuhLunas, pilihanKurang, PESAN_PILIHAN_NASIONAL_TERKUNCI, alasanTolakBatalLunas, dataBayarFormulir, PESAN_BELUM_BAYAR, perluBayarFormulir, statusTagihan, tagihanUntukKlien } from "./aturan";

test("perluBayarFormulir", () => {
   expect(perluBayarFormulir({ berbayar: "IYA", nominal: 150000 })).toBe(true);
   expect(perluBayarFormulir({ berbayar: "IYA", nominal: 0 })).toBe(false);
   expect(perluBayarFormulir({ berbayar: "IYA", nominal: null })).toBe(false);
   expect(perluBayarFormulir({ berbayar: "TIDAK", nominal: 150000 })).toBe(false);
   expect(perluBayarFormulir({ berbayar: null, nominal: 150000 })).toBe(false);
});
test("statusTagihan", () => {
   expect(statusTagihan({ lunas_pada: null, batas_bayar: "2026-12-20" }, "2026-12-20")).toBe("BELUM");
   expect(statusTagihan({ lunas_pada: null, batas_bayar: "2026-12-20" }, "2026-12-21")).toBe("KEDALUWARSA");
   expect(statusTagihan({ lunas_pada: "2026-12-25T01:00:00Z", batas_bayar: "2026-12-20" }, "2026-12-26")).toBe("LUNAS");
});
test("alasanBelumBayar & alasanTolakBatalLunas", () => {
   expect(alasanBelumBayar({ status_bayar_formulir: "TIDAK" })).toBe(PESAN_BELUM_BAYAR);
   expect(alasanBelumBayar({ status_bayar_formulir: "IYA" })).toBeNull();
   expect(alasanTolakBatalLunas({ finalisasi_data: "IYA" })).not.toBeNull();
   expect(alasanTolakBatalLunas({ finalisasi_data: "TIDAK" })).toBeNull();
});

test("dataBayarFormulir", () => {
   expect(dataBayarFormulir({ berbayar: "IYA", nominal: 150000, tanggal_akhir: "2026-12-31" })).toEqual({
      status_bayar_formulir: "TIDAK",
      tagihan: { nominal: 150000, batas_bayar: "2026-12-31" },
   });
   expect(dataBayarFormulir({ berbayar: "TIDAK", nominal: 150000, tanggal_akhir: "2026-12-31" })).toEqual({ status_bayar_formulir: "IYA" });
   expect(dataBayarFormulir({ berbayar: "IYA", nominal: 0, tanggal_akhir: null })).toEqual({ status_bayar_formulir: "IYA" });
});

test("butuhLunas", () => {
   expect(butuhLunas("biodata")).toBe(false);
   expect(butuhLunas("foto")).toBe(false);
   for (const a of ["berkas", "keluarga", "pendidikan", "pilihan", "finalisasi"] as const) expect(butuhLunas(a)).toBe(true);
});

test("tagihanUntukKlien", () => {
   expect(tagihanUntukKlien(null, "2026-12-15")).toBeNull();
   const row = { nominal: "150000", batas_bayar: "2026-12-20", nomor_tagihan: null, lunas_pada: null };
   expect(tagihanUntukKlien(row, "2026-12-15")).toEqual({ nominal: 150000, batas_bayar: "2026-12-20", nomor_tagihan: null, status: "BELUM" });
   expect(tagihanUntukKlien(row, "2026-12-21")?.status).toBe("KEDALUWARSA");
   expect(tagihanUntukKlien({ ...row, lunas_pada: "2026-12-16T01:00:00Z" }, "2026-12-21")?.status).toBe("LUNAS");
});

test("alasanTolakAksiJalur", () => {
   expect(alasanTolakAksiJalur("pilihan", "IYA")).toBe(PESAN_PILIHAN_NASIONAL_TERKUNCI);
   expect(alasanTolakAksiJalur("pilihan", "TIDAK")).toBeNull();
   expect(alasanTolakAksiJalur("pilihan", null)).toBeNull();
   for (const a of ["biodata", "foto", "berkas", "keluarga", "pendidikan", "finalisasi"] as const) expect(alasanTolakAksiJalur(a, "IYA")).toBeNull();
});

test("pilihanKurang", () => {
   expect(pilihanKurang({ jumlah: 1, wajib: 2, khusus_klaim: "TIDAK" })).toBe(true);
   expect(pilihanKurang({ jumlah: 2, wajib: 2, khusus_klaim: "TIDAK" })).toBe(false);
   expect(pilihanKurang({ jumlah: 1, wajib: 2, khusus_klaim: "IYA" })).toBe(false);
});
