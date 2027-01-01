import { describe, expect, test } from "bun:test";
import { alasanTidakBisaDiajukan, type RingkasanPengajuanKrs } from "./aturan-krs";

const krs: RingkasanPengajuanKrs = {
   status: "DRAFT",
   periode_aktif: true,
   id_status_mahasiswa: "A",
   jumlah_kelas: 8,
};

describe("alasanTidakBisaDiajukan", () => {
   test("draft yang berisi kelas bisa diajukan", () => {
      expect(alasanTidakBisaDiajukan(krs)).toBeNull();
      expect(alasanTidakBisaDiajukan({ ...krs, id_status_mahasiswa: "M" })).toBeNull();
   });

   test.each([
      ["sudah disetujui", { status: "DISETUJUI" }, "sudah disetujui"],
      ["sudah diajukan", { status: "PENGAJUAN" }, "sudah diajukan"],
      ["mahasiswa cuti", { id_status_mahasiswa: "C" }, "Status mahasiswa"],
      ["tanpa kelas", { jumlah_kelas: 0 }, "minimal satu kelas"],
      ["periode lama", { periode_aktif: false }, "periode"],
   ] as const)("ditolak: %s", (_, ubah, pesan) => {
      expect(alasanTidakBisaDiajukan({ ...krs, ...ubah })).toContain(pesan);
   });
});
