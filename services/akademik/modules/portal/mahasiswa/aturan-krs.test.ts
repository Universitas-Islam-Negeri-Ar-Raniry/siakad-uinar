import { describe, expect, test } from "bun:test";
import { alasanKelasTidakBisaDiubah, alasanTidakBisaDiajukan, alasanTidakBisaDisunting, type RingkasanPengajuanKrs } from "./aturan-krs";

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

describe("alasanKelasTidakBisaDiubah", () => {
   test("hanya draft pada periode aktif yang bisa diubah", () => {
      expect(alasanKelasTidakBisaDiubah(krs)).toBeNull();
      expect(alasanKelasTidakBisaDiubah({ ...krs, status: "PENGAJUAN" })).toContain("menunggu persetujuan");
      expect(alasanKelasTidakBisaDiubah({ ...krs, status: "DISETUJUI" })).toContain("sudah disetujui");
      expect(alasanKelasTidakBisaDiubah({ ...krs, periode_aktif: false })).toContain("periode aktif");
   });
});

describe("alasanTidakBisaDisunting", () => {
   test("periode aktif hanya untuk KRS yang sudah disetujui", () => {
      expect(alasanTidakBisaDisunting({ status: "DISETUJUI", periode_aktif: true })).toBeNull();
      expect(alasanTidakBisaDisunting({ status: "PENGAJUAN", periode_aktif: true })).toContain("menunggu persetujuan");
      expect(alasanTidakBisaDisunting({ status: "DRAFT", periode_aktif: true })).toContain("belum disetujui");
      expect(alasanTidakBisaDisunting({ status: null, periode_aktif: true })).toContain("belum disetujui");
   });

   test.each(["DRAFT", "PENGAJUAN", "DISETUJUI", null] as const)("periode lama selalu bisa: %s", (status) => {
      expect(alasanTidakBisaDisunting({ status, periode_aktif: false })).toBeNull();
   });
});
