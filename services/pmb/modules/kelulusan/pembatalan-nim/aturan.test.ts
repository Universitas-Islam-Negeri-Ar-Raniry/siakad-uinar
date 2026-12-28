import { describe, expect, test } from "bun:test";
import { alasanTolakDampak, alasanTolakPembatalan, bangunWherePembatalan, cocokKonfirmasi, dataAkademikTerpakai, filterDariQuery, nasibBiodata, pesanDataAkademik, TABEL_AKADEMIK, type KunciAkademik } from "./aturan";

const lunas = { lunas_pada: { not: null } };
// NIM pendaftar yang dibatalkan dihapus dari daftar ulang, jadi barisnya dikenali lewat tabel pembatalan.
const berNim = [{ OR: [{ daftar_ulang_pendaftar: { nim: { not: null } } }, { pembatalan_nim_pendaftar: { isNot: null } }] }];

describe("bangunWherePembatalan", () => {
   test("tanpa filter: pendaftar lunas yang ber-NIM atau NIM-nya sudah dibatalkan", () =>
      expect(bangunWherePembatalan({})).toEqual({ daftar_ulang_pendaftar: lunas, AND: berNim }));
   test("status", () => {
      expect(bangunWherePembatalan({ status: "AKTIF" })).toEqual({ daftar_ulang_pendaftar: lunas, AND: berNim, pembatalan_nim_pendaftar: null });
      expect(bangunWherePembatalan({ status: "DIBATALKAN" })).toEqual({ daftar_ulang_pendaftar: lunas, AND: berNim, pembatalan_nim_pendaftar: { isNot: null } });
      expect(bangunWherePembatalan({ status: "" })).not.toHaveProperty("pembatalan_nim_pendaftar");
   });
   test("periode dan prodi", () => {
      expect(bangunWherePembatalan({ id_periode_pendaftaran: "p" })).toEqual({ daftar_ulang_pendaftar: lunas, AND: berNim, id_periode_pendaftaran: "p" });
      expect(bangunWherePembatalan({ id_program_studi: "00000000-0000-0000-0000-000000000005" })).toEqual({
         daftar_ulang_pendaftar: { ...lunas, program_studi_pendaftaran: { id_program_studi: "00000000-0000-0000-0000-000000000005" } },
         AND: berNim,
      });
   });
   test("search mencakup NIM yang sudah dibatalkan", () => {
      const isi = { contains: "budi", mode: "insensitive" };
      expect(bangunWherePembatalan({ search: "budi" }).OR).toEqual([
         { nama_mahasiswa: isi },
         { kode_pendaftar: isi },
         { nik: isi },
         { daftar_ulang_pendaftar: { nim: { contains: "budi" } } },
         { pembatalan_nim_pendaftar: { is: { nim: { contains: "budi" } } } },
      ]);
   });
});

test("filterDariQuery", () => {
   expect(filterDariQuery({ id_periode_pendaftaran: "", id_program_studi: "00000000-0000-0000-0000-000000000007", status: "", search: "  x " })).toEqual({ id_program_studi: "00000000-0000-0000-0000-000000000007", search: "x" });
   expect(filterDariQuery({ status: "DIBATALKAN" })).toEqual({ status: "DIBATALKAN" });
   expect(filterDariQuery({ status: "LAIN" })).toEqual({});
});

describe("alasanTolakPembatalan", () => {
   test("belum ber-NIM", () => expect(alasanTolakPembatalan({ nim: null, lunas: false, sudahDibatalkan: false })).toBe("Pendaftar belum memiliki NIM."));
   test("lunas tanpa NIM", () => expect(alasanTolakPembatalan({ nim: null, lunas: true, sudahDibatalkan: false })).toBe("Pendaftar belum memiliki NIM."));
   test("sudah dibatalkan", () => expect(alasanTolakPembatalan({ nim: "260101001", lunas: true, sudahDibatalkan: true })).toBe("NIM sudah dibatalkan."));
   test("sudah dibatalkan, NIM di daftar ulang sudah dihapus", () =>
      expect(alasanTolakPembatalan({ nim: null, lunas: true, sudahDibatalkan: true })).toBe("NIM sudah dibatalkan."));
   test("boleh", () => expect(alasanTolakPembatalan({ nim: "260101001", lunas: true, sudahDibatalkan: false })).toBeNull());
});

describe("data akademik", () => {
   const nol = Object.fromEntries(Object.keys(TABEL_AKADEMIK).map((k) => [k, 0])) as Record<KunciAkademik, number>;
   test("label yang dipakai, urut TABEL_AKADEMIK", () => expect(dataAkademikTerpakai({ ...nol, tugas_akhir: 1, krs: 2 })).toEqual(["KRS", "Tugas akhir"]));
   test("semua nol", () => expect(dataAkademikTerpakai(nol)).toEqual([]));
   test("mencakup semua tabel yang FK ke riwayat_pendidikan", () =>
      expect(Object.keys(TABEL_AKADEMIK).sort()).toEqual(
         [
            "aktivitas_mbkm",
            "aktivitas_prestasi",
            "krs",
            "lulus_do",
            "matakuliah_konversi",
            "pembimbing_akademik",
            "peserta_kegiatan_pendukung",
            "peserta_wisuda",
            "peserta_yudisium",
            "presensi_mahasiswa",
            "proposal_tugas_akhir",
            "status_semester",
            "transkrip",
            "tugas_akhir",
         ].sort(),
      ));
   test("pesan", () =>
      expect(pesanDataAkademik(["KRS", "Status semester"])).toBe(
         "Mahasiswa sudah memiliki data akademik (KRS, Status semester). Proses pengunduran diri lewat SIAKAD akademik.",
      ));
});

test("nasibBiodata", () => {
   expect(nasibBiodata(0)).toBe("HAPUS");
   expect(nasibBiodata(1)).toBe("PERTAHANKAN");
});

test("cocokKonfirmasi", () => {
   expect(cocokKonfirmasi(" 260101001 ", "260101001")).toBe(true);
   expect(cocokKonfirmasi("26010100", "260101001")).toBe(false);
});

describe("alasanTolakDampak", () => {
   test("ada data akademik: ditolak sebelum admin mengisi form", () =>
      expect(alasanTolakDampak(["KRS"])).toBe("Mahasiswa sudah memiliki data akademik (KRS). Proses pengunduran diri lewat SIAKAD akademik."));
   test("tanpa data akademik: boleh", () => expect(alasanTolakDampak([])).toBeNull());
});
