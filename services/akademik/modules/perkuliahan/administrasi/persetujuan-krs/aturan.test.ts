import { describe, expect, test } from "bun:test";
import { alasanTidakBisaDisetujui, type RingkasanKrs } from "./aturan";

const krs: RingkasanKrs = {
   status: "PENGAJUAN",
   periode_aktif: true,
   id_status_mahasiswa: "A",
   jumlah_kelas: 8,
   total_sks: 24,
   batas_sks: 24,
};

describe("alasanTidakBisaDisetujui", () => {
   test("bisa disetujui sampai tepat di batas SKS", () => {
      expect(alasanTidakBisaDisetujui(krs)).toBeNull();
      expect(alasanTidakBisaDisetujui({ ...krs, id_status_mahasiswa: "M" })).toBeNull();
   });

   test.each([
      ["melebihi batas", { total_sks: 25 }, "melebihi batas 24"],
      ["masih draft", { status: "DRAFT" }, "tidak sedang menunggu"],
      ["sudah disetujui", { status: "DISETUJUI" }, "tidak sedang menunggu"],
      ["tanpa status", { status: null }, "tidak sedang menunggu"],
      ["mahasiswa cuti", { id_status_mahasiswa: "C" }, "Status mahasiswa"],
      ["tanpa kelas", { jumlah_kelas: 0, total_sks: 0 }, "belum berisi kelas"],
      ["periode lama", { periode_aktif: false }, "periode"],
   ] as const)("ditolak: %s", (_, ubah, pesan) => {
      expect(alasanTidakBisaDisetujui({ ...krs, ...ubah })).toContain(pesan);
   });
});
