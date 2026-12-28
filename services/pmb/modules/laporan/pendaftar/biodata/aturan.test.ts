import { expect, test } from "bun:test";
import { alamatLaporan, tanggalLaporan, whereBiodata, wherePeriode } from "./aturan";

const UUID = "11111111-1111-4111-8111-111111111111";

test("tanpa filter tidak membatasi apa pun", () => {
   expect(wherePeriode({})).toBeUndefined();
   expect(whereBiodata({})).toEqual({});
});

test("filter periode, jalur, gelombang, sistem kuliah, dan jenis seleksi digabung di periode pendaftaran", () => {
   expect(
      whereBiodata({ id_periode: 20261, id_jalur_pendaftaran: 2, id_gelombang: UUID, id_sistem_kuliah: UUID, id_jenis_seleksi: UUID }),
   ).toEqual({
      periode_pendaftaran: {
         id_periode: 20261,
         id_jalur_pendaftaran: 2,
         id_gelombang: UUID,
         id_sistem_kuliah: UUID,
         seleksi_pendaftaran: { some: { id_jenis_seleksi: UUID } },
      },
   });
});

test("status akun dan belum finalisasi dari kolom; tahap lain dihitung repository", () => {
   expect(whereBiodata({ status: "AKTIF" })).toEqual({ aktif: "IYA" });
   expect(whereBiodata({ status: "TIDAK_AKTIF" })).toEqual({ aktif: "TIDAK" });
   expect(whereBiodata({ status: "BELUM_FINALISASI" })).toEqual({ finalisasi_data: "TIDAK" });
   expect(whereBiodata({ status: "TERVERIFIKASI" })).toEqual({});
});

test("tanggal daftar awal dan akhir ikut dihitung dan boleh diisi salah satu", () => {
   expect(whereBiodata({ tanggal_awal: "2026-12-01", tanggal_akhir: "2026-12-09" })).toEqual({
      tanggal_daftar: { gte: new Date("2026-12-01"), lte: new Date("2026-12-09") },
   });
   expect(whereBiodata({ tanggal_akhir: "2026-12-09" })).toEqual({ tanggal_daftar: { lte: new Date("2026-12-09") } });
});

test("tanggalLaporan dan alamatLaporan melewati bagian kosong", () => {
   expect(tanggalLaporan("2026-12-09T00:00:00.000Z")).toBe("09-12-2026");
   expect(tanggalLaporan(null)).toBe("");
   expect(alamatLaporan({ jalan: "Jl. A", dusun: "", rt: "1", rw: null, kelurahan: "Kopelma" })).toBe("Jl. A, RT 1/RW -, Kopelma");
   expect(alamatLaporan({ jalan: "Jl. A", dusun: " ", rt: null, rw: null, kelurahan: null })).toBe("Jl. A");
});
