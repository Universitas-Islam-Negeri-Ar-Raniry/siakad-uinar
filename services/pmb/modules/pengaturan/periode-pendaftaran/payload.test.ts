import { expect, test } from "bun:test";
import { toPayload } from "./service";

const body = {
   id_periode: 1,
   id_gelombang: "g",
   id_jalur_pendaftaran: 1,
   id_sistem_kuliah: 1,
   id_tingkat_pend: "00000000-0000-0000-0000-000000000001",
   status: "AKTIF",
   proses_seleksi: "TIDAK",
   tanggal_mulai: "2026-01-01",
   tanggal_berakhir: "2026-01-02",
   tanggal_akhir_finalisasi: "2026-01-02",
   tanggal_awal_daftar_ulang: "2026-01-03",
   tanggal_akhir_daftar_ulang: "2026-01-04",
   buka_kip_kuliah: "TIDAK",
   buka_beasiswa: "TIDAK",
   buka_konsentrasi: "TIDAK",
   periode_pembayaran: "TIDAK",
} as unknown as Parameters<typeof toPayload>[0];

test("toPayload membiarkan khusus_klaim undefined bila tidak dikirim", () => {
   expect(toPayload(body, "u").khusus_klaim).toBeUndefined();
   expect(toPayload({ ...body, khusus_klaim: "IYA" }, "u").khusus_klaim).toBe("IYA");
});
